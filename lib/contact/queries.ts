import "server-only";
import { sql } from "@/lib/db";

export type ContactInfo = {
  email: string;
  instagram: string;
  linkedin: string;
  github: string;
};

// Used if the database can't be reached, so the public Contact page never breaks.
export const DEFAULT_CONTACT: ContactInfo = {
  email: "makmal316@gmail.com",
  instagram: "maakmall",
  linkedin: "maakmall",
  github: "maakmall",
};

export async function getContactInfo(): Promise<ContactInfo> {
  try {
    const [row] = await sql`SELECT email, instagram, linkedin, github FROM contact_info WHERE id = 1`;
    if (!row) return DEFAULT_CONTACT;
    return {
      email: row.email ?? "",
      instagram: row.instagram ?? "",
      linkedin: row.linkedin ?? "",
      github: row.github ?? "",
    };
  } catch (error) {
    console.error("Failed to load contact info", error);
    return DEFAULT_CONTACT;
  }
}
