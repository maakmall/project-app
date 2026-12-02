"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { isUlid, ulid } from "@/lib/ulid";
import { deleteImage, fetchSimpleIcon, putImage, readUpload } from "@/lib/media/storage";

export type SkillFormState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      done?: number; // changes on every successful save so the dialog can close
    }
  | undefined;

export type ActionResult = { success?: string; error?: string };

const SkillSchema = z.object({
  name: z.string().trim().min(1, { error: "Enter a name." }).max(50, { error: "Max 50 characters." }),
  simpleIcon: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9.+-]*$/, { error: "Use a Simple Icons slug, e.g. laravel or nextdotjs." })
    .max(60),
  sortOrder: z.coerce.number({ error: "Enter a number." }).int().min(-100000).max(100000),
  isVisible: z.boolean(),
});

function revalidateSkills() {
  revalidatePath("/skills");
  revalidatePath("/projects");
  revalidatePath("/dashboard/skills");
  revalidatePath("/dashboard/applications", "layout");
}

const isUniqueViolation = (err: unknown) => (err as { code?: string })?.code === "23505";

export async function saveSkill(_prev: SkillFormState, formData: FormData): Promise<SkillFormState> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (id && !isUlid(id)) return { error: "Skill not found." };

  const parsed = SkillSchema.safeParse({
    name: formData.get("name") ?? "",
    simpleIcon: formData.get("simpleIcon") ?? "",
    sortOrder: formData.get("sortOrder") || 0,
    isVisible: formData.get("isVisible") === "on",
  });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;

  const upload = await readUpload(formData.get("iconFile"), { maxBytes: 512 * 1024, allowSvg: true });
  if (upload && "error" in upload) return { fieldErrors: { iconFile: [upload.error] } };
  const removeIcon = formData.get("removeIcon") === "on";

  // Work out the new icon: an uploaded file wins, then a Simple Icons slug.
  let newIcon: string | undefined; // undefined = keep the current one
  try {
    if (upload) {
      newIcon = await putImage("skills", upload.body, upload.type);
    } else if (d.simpleIcon) {
      const svg = await fetchSimpleIcon(d.simpleIcon);
      if (!svg) return { fieldErrors: { simpleIcon: ["No Simple Icons logo with this slug."] } };
      newIcon = await putImage("skills", svg, "image/svg+xml");
    }
  } catch (err) {
    console.error("Skill icon upload failed", err);
    return { error: "Could not upload the icon. Please try again." };
  }

  try {
    if (id) {
      const [old] = await sql`SELECT icon FROM skills WHERE id = ${id}`;
      if (!old) {
        await deleteImage(newIcon);
        return { error: "Skill not found." };
      }
      const icon = newIcon !== undefined ? newIcon : removeIcon ? null : old.icon;
      await sql`
        UPDATE skills SET name = ${d.name}, icon = ${icon}, sort_order = ${d.sortOrder}, is_visible = ${d.isVisible}
        WHERE id = ${id}`;
      if (icon !== old.icon) await deleteImage(old.icon);
    } else {
      await sql`
        INSERT INTO skills (id, name, icon, sort_order, is_visible)
        VALUES (${ulid()}, ${d.name}, ${newIcon ?? null}, ${d.sortOrder}, ${d.isVisible})`;
    }
  } catch (err) {
    await deleteImage(newIcon);
    if (isUniqueViolation(err)) return { fieldErrors: { name: ["A skill with this name already exists."] } };
    console.error("saveSkill failed", err);
    return { error: "Could not save the skill. Please try again." };
  }

  revalidateSkills();
  return { success: id ? "Skill updated." : "Skill added.", done: Date.now() };
}

export async function setSkillVisible(id: string, visible: boolean): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Skill not found." };
  const rows = await sql`UPDATE skills SET is_visible = ${visible} WHERE id = ${id} RETURNING id`;
  if (!rows.length) return { error: "Skill not found." };
  revalidateSkills();
  return { success: visible ? "Skill is now visible." : "Skill is now hidden." };
}

export async function deleteSkill(id: string): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Skill not found." };
  const [row] = await sql`DELETE FROM skills WHERE id = ${id} RETURNING icon`;
  if (!row) return { error: "Skill not found." };
  await deleteImage(row.icon);
  revalidateSkills();
  return { success: "Skill deleted." };
}
