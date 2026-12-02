import "server-only";
import { sql } from "@/lib/db";
import { mediaUrl } from "@/lib/media/storage";

export type Education = {
  id: string;
  institution: string;
  degree: string | null;
  fieldOfStudy: string | null;
  grade: string | null;
  start: string; // "YYYY-MM"
  end: string | null; // null = present
  description: string;
  logo: string | null;
  logoUrl: string | null;
  isVisible: boolean;
};

type Row = Record<string, unknown>;

const toEducation = (r: Row): Education => ({
  id: String(r.id),
  institution: String(r.institution),
  degree: (r.degree as string | null) ?? null,
  fieldOfStudy: (r.field_of_study as string | null) ?? null,
  grade: (r.grade as string | null) ?? null,
  start: String(r.start_month),
  end: (r.end_month as string | null) ?? null,
  description: String(r.description ?? ""),
  logo: (r.logo as string | null) ?? null,
  logoUrl: mediaUrl(r.logo as string | null),
  isVisible: Boolean(r.is_visible),
});

/** Dashboard: every education, current ones first, then newest. */
export async function listEducations(): Promise<Education[]> {
  const rows = await sql`
    SELECT id, institution, degree, field_of_study, grade, description, logo, is_visible,
           to_char(start_date, 'YYYY-MM') AS start_month, to_char(end_date, 'YYYY-MM') AS end_month
    FROM educations
    ORDER BY (end_date IS NULL) DESC, start_date DESC, end_date DESC`;
  return rows.map(toEducation);
}

/** Public About page. */
export async function listVisibleEducations(): Promise<Education[]> {
  return (await listEducations()).filter((e) => e.isVisible);
}
