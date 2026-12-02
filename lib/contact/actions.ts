"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";

export type ContactFormState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      values?: Record<string, string>;
    }
  | undefined;

// Accepts a plain username, "@username", or a full profile URL, and keeps only the username.
function username(host: RegExp) {
  return z
    .string()
    .trim()
    .transform((v) => v.replace(host, "").replace(/^@/, "").replace(/\/+$/, ""))
    .pipe(
      z
        .string()
        .max(100, { error: "Too long." })
        .regex(/^[A-Za-z0-9._-]*$/, { error: "Use only the username (letters, numbers, . _ -)." }),
    );
}

const ContactSchema = z.object({
  email: z.union([z.literal(""), z.email({ error: "Enter a valid email address." })]),
  instagram: username(/^(https?:\/\/)?(www\.)?instagram\.com\//i),
  linkedin: username(/^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\//i),
  github: username(/^(https?:\/\/)?(www\.)?github\.com\//i),
});

export async function updateContactInfo(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  await requireUser();
  const values = {
    email: String(formData.get("email") ?? "").trim(),
    instagram: String(formData.get("instagram") ?? ""),
    linkedin: String(formData.get("linkedin") ?? ""),
    github: String(formData.get("github") ?? ""),
  };
  const parsed = ContactSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }
  const d = parsed.data;
  const nullIfEmpty = (v: string) => (v === "" ? null : v);

  await sql`
    INSERT INTO contact_info (id, email, instagram, linkedin, github)
    VALUES (1, ${nullIfEmpty(d.email.toLowerCase())}, ${nullIfEmpty(d.instagram)}, ${nullIfEmpty(d.linkedin)}, ${nullIfEmpty(d.github)})
    ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      instagram = EXCLUDED.instagram,
      linkedin = EXCLUDED.linkedin,
      github = EXCLUDED.github
  `;
  revalidatePath("/contact");
  return {
    success: "Contact details updated.",
    values: { email: d.email.toLowerCase(), instagram: d.instagram, linkedin: d.linkedin, github: d.github },
  };
}
