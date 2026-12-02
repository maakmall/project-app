import "server-only";
import { z } from "zod";
import { putImage, readUpload } from "@/lib/media/storage";

// Helpers for the experiences / educations / certifications Server Actions.
// Kept out of the "use server" files: those may only export async functions.

export type BiodataFormState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      done?: number; // changes on every successful save so the dialog can close
    }
  | undefined;

export type ActionResult = { success?: string; error?: string };

/** <input type="month"> value ("2024-03"), required. */
export const month = (label: string) =>
  z.string().trim().regex(/^\d{4}-(0[1-9]|1[0-2])$/, { error: `Pick the ${label}.` });

/** Optional month; "" becomes null. */
export const optionalMonth = z
  .string()
  .trim()
  .regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/, { error: "Pick a month." })
  .transform((v) => v || null);

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Max ${max} characters.` })
    .transform((v) => v || null);

export const optionalUrl = z
  .string()
  .trim()
  .max(255, { error: "Max 255 characters." })
  .refine((v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+/i.test(v), { error: "Enter a full URL starting with https://" })
  .transform((v) => v || null);

/** "2024-03" -> "2024-03-01" for a date column. */
export const toDate = (m: string | null) => (m ? `${m}-01` : null);

/** Field error when an end month is before the start month (both "YYYY-MM"). */
export function checkRange(start: string, end: string | null, field: string, message: string) {
  return end && end < start ? { fieldErrors: { [field]: [message] } } : null;
}

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");
export const formValues = (formData: FormData, names: string[]) =>
  Object.fromEntries(names.map((n) => [n, str(formData.get(n))]));

/**
 * Reads the optional image upload `<field>File` (+ `remove<Field>` checkbox) and uploads it.
 * Returns `next`: undefined = keep the current image, null = remove it, string = new key.
 */
export async function readImageField(
  formData: FormData,
  field: string,
  folder: string,
  maxBytes: number,
): Promise<{ next: string | null | undefined; uploaded?: string } | { fieldErrors: Record<string, string[]> } | { error: string }> {
  const upload = await readUpload(formData.get(`${field}File`), { maxBytes, allowSvg: true });
  if (upload && "error" in upload) return { fieldErrors: { [`${field}File`]: [upload.error] } };
  if (upload) {
    try {
      const key = await putImage(folder, upload.body, upload.type);
      return { next: key, uploaded: key };
    } catch (err) {
      console.error(`${folder} image upload failed`, err);
      return { error: "Could not upload the image. Please try again." };
    }
  }
  const remove = formData.get(`remove${field[0].toUpperCase()}${field.slice(1)}`) === "on";
  return { next: remove ? null : undefined };
}

