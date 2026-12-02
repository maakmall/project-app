"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { isUlid, ulid } from "@/lib/ulid";
import { deleteImage } from "@/lib/media/storage";
import {
  checkRange,
  formValues,
  month,
  optionalMonth,
  optionalText,
  optionalUrl,
  readImageField,
  toDate,
  type ActionResult,
  type BiodataFormState,
} from "@/lib/biodata/form";

// Note: a "use server" file may only export async functions (types are fine).

const Schema = z.object({
  role: z.string().trim().min(1, { error: "Enter the role." }).max(100, { error: "Max 100 characters." }),
  company: z.string().trim().min(1, { error: "Enter the company." }).max(100, { error: "Max 100 characters." }),
  companyUrl: optionalUrl,
  employmentType: z.enum(["full_time", "part_time", "contract", "freelance", "internship"], {
    error: "Pick an employment type.",
  }),
  location: optionalText(100),
  start: month("start month"),
  end: optionalMonth,
  description: z.string().trim().max(5000, { error: "Max 5000 characters." }),
});

function revalidate() {
  revalidatePath("/about");
  revalidatePath("/dashboard/experiences");
}

export async function saveExperience(_prev: BiodataFormState, formData: FormData): Promise<BiodataFormState> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (id && !isUlid(id)) return { error: "Experience not found." };

  const values = formValues(formData, ["role", "company", "companyUrl", "employmentType", "location", "start", "end", "description"]);
  const current = formData.get("current") === "on";
  const parsed = Schema.safeParse({ ...values, end: current ? "" : values.end });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;
  if (!current && !d.end) return { fieldErrors: { end: ["Pick the end month, or tick “I currently work here”."] } };
  const range = checkRange(d.start, d.end, "end", "The end month can't be before the start month.");
  if (range) return range;

  const img = await readImageField(formData, "logo", "experiences", 1024 * 1024);
  if (!("next" in img)) return img;
  const isVisible = formData.get("isVisible") === "on";

  try {
    if (id) {
      const [old] = await sql`SELECT logo FROM experiences WHERE id = ${id}`;
      if (!old) {
        await deleteImage(img.uploaded);
        return { error: "Experience not found." };
      }
      const logo = img.next === undefined ? old.logo : img.next;
      await sql`
        UPDATE experiences SET role = ${d.role}, company = ${d.company}, company_url = ${d.companyUrl},
          employment_type = ${d.employmentType}, location = ${d.location}, start_date = ${toDate(d.start)},
          end_date = ${toDate(d.end)}, description = ${d.description}, logo = ${logo}, is_visible = ${isVisible}
        WHERE id = ${id}`;
      if (logo !== old.logo) await deleteImage(old.logo);
    } else {
      await sql`
        INSERT INTO experiences (id, role, company, company_url, employment_type, location, start_date, end_date, description, logo, is_visible)
        VALUES (${ulid()}, ${d.role}, ${d.company}, ${d.companyUrl}, ${d.employmentType}, ${d.location},
                ${toDate(d.start)}, ${toDate(d.end)}, ${d.description}, ${img.next ?? null}, ${isVisible})`;
    }
  } catch (err) {
    await deleteImage(img.uploaded);
    console.error("saveExperience failed", err);
    return { error: "Could not save the experience. Please try again." };
  }

  revalidate();
  return { success: id ? "Experience updated." : "Experience added.", done: Date.now() };
}

export async function setExperienceVisible(id: string, visible: boolean): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Experience not found." };
  const rows = await sql`UPDATE experiences SET is_visible = ${visible} WHERE id = ${id} RETURNING id`;
  if (!rows.length) return { error: "Experience not found." };
  revalidate();
  return { success: visible ? "Experience is now visible." : "Experience is now hidden." };
}

export async function deleteExperience(id: string): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Experience not found." };
  const [row] = await sql`DELETE FROM experiences WHERE id = ${id} RETURNING logo`;
  if (!row) return { error: "Experience not found." };
  await deleteImage(row.logo);
  revalidate();
  return { success: "Experience deleted." };
}
