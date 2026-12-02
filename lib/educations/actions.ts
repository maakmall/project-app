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
  readImageField,
  toDate,
  type ActionResult,
  type BiodataFormState,
} from "@/lib/biodata/form";

// Note: a "use server" file may only export async functions (types are fine).

const Schema = z.object({
  institution: z.string().trim().min(1, { error: "Enter the school or university." }).max(150, { error: "Max 150 characters." }),
  degree: optionalText(100),
  fieldOfStudy: optionalText(100),
  grade: optionalText(30),
  start: month("start month"),
  end: optionalMonth,
  description: z.string().trim().max(5000, { error: "Max 5000 characters." }),
});

function revalidate() {
  revalidatePath("/about");
  revalidatePath("/dashboard/educations");
}

export async function saveEducation(_prev: BiodataFormState, formData: FormData): Promise<BiodataFormState> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (id && !isUlid(id)) return { error: "Education not found." };

  const values = formValues(formData, ["institution", "degree", "fieldOfStudy", "grade", "start", "end", "description"]);
  const current = formData.get("current") === "on";
  const parsed = Schema.safeParse({ ...values, end: current ? "" : values.end });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;
  if (!current && !d.end) return { fieldErrors: { end: ["Pick the end month (or expected), or tick “I currently study here”."] } };
  const range = checkRange(d.start, d.end, "end", "The end month can't be before the start month.");
  if (range) return range;

  const img = await readImageField(formData, "logo", "educations", 1024 * 1024);
  if (!("next" in img)) return img;
  const isVisible = formData.get("isVisible") === "on";

  try {
    if (id) {
      const [old] = await sql`SELECT logo FROM educations WHERE id = ${id}`;
      if (!old) {
        await deleteImage(img.uploaded);
        return { error: "Education not found." };
      }
      const logo = img.next === undefined ? old.logo : img.next;
      await sql`
        UPDATE educations SET institution = ${d.institution}, degree = ${d.degree}, field_of_study = ${d.fieldOfStudy},
          grade = ${d.grade}, start_date = ${toDate(d.start)}, end_date = ${toDate(d.end)},
          description = ${d.description}, logo = ${logo}, is_visible = ${isVisible}
        WHERE id = ${id}`;
      if (logo !== old.logo) await deleteImage(old.logo);
    } else {
      await sql`
        INSERT INTO educations (id, institution, degree, field_of_study, grade, start_date, end_date, description, logo, is_visible)
        VALUES (${ulid()}, ${d.institution}, ${d.degree}, ${d.fieldOfStudy}, ${d.grade},
                ${toDate(d.start)}, ${toDate(d.end)}, ${d.description}, ${img.next ?? null}, ${isVisible})`;
    }
  } catch (err) {
    await deleteImage(img.uploaded);
    console.error("saveEducation failed", err);
    return { error: "Could not save the education. Please try again." };
  }

  revalidate();
  return { success: id ? "Education updated." : "Education added.", done: Date.now() };
}

export async function setEducationVisible(id: string, visible: boolean): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Education not found." };
  const rows = await sql`UPDATE educations SET is_visible = ${visible} WHERE id = ${id} RETURNING id`;
  if (!rows.length) return { error: "Education not found." };
  revalidate();
  return { success: visible ? "Education is now visible." : "Education is now hidden." };
}

export async function deleteEducation(id: string): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Education not found." };
  const [row] = await sql`DELETE FROM educations WHERE id = ${id} RETURNING logo`;
  if (!row) return { error: "Education not found." };
  await deleteImage(row.logo);
  revalidate();
  return { success: "Education deleted." };
}
