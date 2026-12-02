"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { isUlid, ulid } from "@/lib/ulid";
import { deleteImage, putImage, readUpload } from "@/lib/media/storage";

export type ApplicationFormState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      savedId?: string;
      done?: number;
    }
  | undefined;

export type ActionResult = { success?: string; error?: string };

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const optionalUrl = z
  .string()
  .trim()
  .max(255, { error: "Max 255 characters." })
  .refine((v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+/i.test(v), { error: "Enter a full URL starting with https://" });

const ApplicationSchema = z
  .object({
    name: z.string().trim().min(1, { error: "Enter a name." }).max(100, { error: "Max 100 characters." }),
    description: z.string().trim().max(5000, { error: "Max 5000 characters." }),
    repository: optionalUrl,
    previewUrl: optionalUrl,
    designedBy: z.string().trim().max(100, { error: "Max 100 characters." }),
    isOpenSource: z.boolean(),
    isVisible: z.boolean(),
    sortOrder: z.coerce.number({ error: "Enter a number." }).int().min(-100000).max(100000),
    skillIds: z.array(z.string().refine(isUlid)).max(50),
  })
  .refine((d) => !d.isOpenSource || d.repository !== "", {
    path: ["repository"],
    error: "Add the repository URL for an open source project.",
  });

function revalidateApplications() {
  revalidatePath("/projects");
  revalidatePath("/sitemap.xml");
  revalidatePath("/skills");
  revalidatePath("/dashboard/applications", "layout");
  revalidatePath("/dashboard/skills");
}

const nullIfEmpty = (v: string) => (v === "" ? null : v);

export async function saveApplication(
  _prev: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (id && !isUlid(id)) return { error: "Application not found." };

  const parsed = ApplicationSchema.safeParse({
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    repository: formData.get("repository") ?? "",
    previewUrl: formData.get("previewUrl") ?? "",
    designedBy: formData.get("designedBy") ?? "",
    isOpenSource: formData.get("isOpenSource") === "on",
    isVisible: formData.get("isVisible") === "on",
    sortOrder: formData.get("sortOrder") || 0,
    skillIds: [...new Set(formData.getAll("skillIds").map(String))],
  });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;

  const upload = await readUpload(formData.get("imageFile"), { maxBytes: MAX_IMAGE_BYTES, allowSvg: false });
  if (upload && "error" in upload) return { fieldErrors: { imageFile: [upload.error] } };
  const removeImage = formData.get("removeImage") === "on";

  let newImage: string | undefined;
  if (upload) {
    try {
      newImage = await putImage("applications", upload.body, upload.type);
    } catch (err) {
      console.error("Application image upload failed", err);
      return { error: "Could not upload the image. Please try again." };
    }
  }

  const appId = id || ulid();
  let oldImage: string | null = null;
  try {
    if (id) {
      const [old] = await sql`SELECT image FROM applications WHERE id = ${id}`;
      if (!old) {
        await deleteImage(newImage);
        return { error: "Application not found." };
      }
      oldImage = old.image;
    }
    const image = newImage !== undefined ? newImage : removeImage ? null : oldImage;

    const write = id
      ? sql`
          UPDATE applications SET
            name = ${d.name}, description = ${d.description}, repository = ${nullIfEmpty(d.repository)},
            is_open_source = ${d.isOpenSource}, preview_url = ${nullIfEmpty(d.previewUrl)},
            designed_by = ${nullIfEmpty(d.designedBy)}, image = ${image},
            is_visible = ${d.isVisible}, sort_order = ${d.sortOrder}
          WHERE id = ${id}`
      : sql`
          INSERT INTO applications
            (id, name, description, repository, is_open_source, preview_url, designed_by, image, is_visible, sort_order)
          VALUES
            (${appId}, ${d.name}, ${d.description}, ${nullIfEmpty(d.repository)}, ${d.isOpenSource},
             ${nullIfEmpty(d.previewUrl)}, ${nullIfEmpty(d.designedBy)}, ${image}, ${d.isVisible}, ${d.sortOrder})`;

    // One transaction: row + its skill links (in the order they were picked).
    await sql.transaction([
      write,
      sql`DELETE FROM application_skills WHERE application_id = ${appId}`,
      sql`
        INSERT INTO application_skills (application_id, skill_id, position)
        SELECT ${appId}, s.id, t.ord - 1
        FROM unnest(${d.skillIds}::text[]) WITH ORDINALITY AS t(skill_id, ord)
        JOIN skills s ON s.id = t.skill_id`,
    ]);

    if (image !== oldImage) await deleteImage(oldImage);
  } catch (err) {
    await deleteImage(newImage);
    console.error("saveApplication failed", err);
    return { error: "Could not save the application. Please try again." };
  }

  revalidateApplications();
  return { success: id ? "Application updated." : "Application created.", savedId: appId, done: Date.now() };
}

export async function setApplicationVisible(id: string, visible: boolean): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Application not found." };
  const rows = await sql`UPDATE applications SET is_visible = ${visible} WHERE id = ${id} RETURNING id`;
  if (!rows.length) return { error: "Application not found." };
  revalidateApplications();
  return { success: visible ? "Application is now visible." : "Application is now hidden." };
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Application not found." };
  const [row] = await sql`DELETE FROM applications WHERE id = ${id} RETURNING image`;
  if (!row) return { error: "Application not found." };
  await deleteImage(row.image);
  revalidateApplications();
  return { success: "Application deleted." };
}
