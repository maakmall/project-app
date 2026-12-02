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
  name: z.string().trim().min(1, { error: "Enter the certification name." }).max(150, { error: "Max 150 characters." }),
  issuer: z.string().trim().min(1, { error: "Enter the issuing organization." }).max(100, { error: "Max 100 characters." }),
  issued: month("issue month"),
  expires: optionalMonth,
  credentialId: optionalText(100),
  credentialUrl: optionalUrl,
});

function revalidate() {
  revalidatePath("/about");
  revalidatePath("/dashboard/certifications");
}

export async function saveCertification(_prev: BiodataFormState, formData: FormData): Promise<BiodataFormState> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (id && !isUlid(id)) return { error: "Certification not found." };

  const values = formValues(formData, ["name", "issuer", "issued", "expires", "credentialId", "credentialUrl"]);
  const noExpiry = formData.get("noExpiry") === "on";
  const parsed = Schema.safeParse({ ...values, expires: noExpiry ? "" : values.expires });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;
  const range = checkRange(d.issued, d.expires, "expires", "The expiry month can't be before the issue month.");
  if (range) return range;

  const img = await readImageField(formData, "image", "certifications", 4 * 1024 * 1024);
  if (!("next" in img)) return img;
  const isVisible = formData.get("isVisible") === "on";

  try {
    if (id) {
      const [old] = await sql`SELECT image FROM certifications WHERE id = ${id}`;
      if (!old) {
        await deleteImage(img.uploaded);
        return { error: "Certification not found." };
      }
      const image = img.next === undefined ? old.image : img.next;
      await sql`
        UPDATE certifications SET name = ${d.name}, issuer = ${d.issuer}, issue_date = ${toDate(d.issued)},
          expiry_date = ${toDate(d.expires)}, credential_id = ${d.credentialId}, credential_url = ${d.credentialUrl},
          image = ${image}, is_visible = ${isVisible}
        WHERE id = ${id}`;
      if (image !== old.image) await deleteImage(old.image);
    } else {
      await sql`
        INSERT INTO certifications (id, name, issuer, issue_date, expiry_date, credential_id, credential_url, image, is_visible)
        VALUES (${ulid()}, ${d.name}, ${d.issuer}, ${toDate(d.issued)}, ${toDate(d.expires)},
                ${d.credentialId}, ${d.credentialUrl}, ${img.next ?? null}, ${isVisible})`;
    }
  } catch (err) {
    await deleteImage(img.uploaded);
    console.error("saveCertification failed", err);
    return { error: "Could not save the certification. Please try again." };
  }

  revalidate();
  return { success: id ? "Certification updated." : "Certification added.", done: Date.now() };
}

export async function setCertificationVisible(id: string, visible: boolean): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Certification not found." };
  const rows = await sql`UPDATE certifications SET is_visible = ${visible} WHERE id = ${id} RETURNING id`;
  if (!rows.length) return { error: "Certification not found." };
  revalidate();
  return { success: visible ? "Certification is now visible." : "Certification is now hidden." };
}

export async function deleteCertification(id: string): Promise<ActionResult> {
  await requireUser();
  if (!isUlid(id)) return { error: "Certification not found." };
  const [row] = await sql`DELETE FROM certifications WHERE id = ${id} RETURNING image`;
  if (!row) return { error: "Certification not found." };
  await deleteImage(row.image);
  revalidate();
  return { success: "Certification deleted." };
}
