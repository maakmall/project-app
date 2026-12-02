import "server-only";
import { sql } from "@/lib/db";
import { mediaUrl } from "@/lib/media/storage";

export type Experience = {
  id: string;
  role: string;
  company: string;
  companyUrl: string | null;
  employmentType: string;
  location: string | null;
  start: string; // "YYYY-MM"
  end: string | null; // null = present
  description: string;
  logo: string | null;
  logoUrl: string | null;
  isVisible: boolean;
};

type Row = Record<string, unknown>;

const toExperience = (r: Row): Experience => ({
  id: String(r.id),
  role: String(r.role),
  company: String(r.company),
  companyUrl: (r.company_url as string | null) ?? null,
  employmentType: String(r.employment_type),
  location: (r.location as string | null) ?? null,
  start: String(r.start_month),
  end: (r.end_month as string | null) ?? null,
  description: String(r.description ?? ""),
  logo: (r.logo as string | null) ?? null,
  logoUrl: mediaUrl(r.logo as string | null),
  isVisible: Boolean(r.is_visible),
});

/** Dashboard: every experience, current ones first, then newest. */
export async function listExperiences(): Promise<Experience[]> {
  const rows = await sql`
    SELECT id, role, company, company_url, employment_type, location, description, logo, is_visible,
           to_char(start_date, 'YYYY-MM') AS start_month, to_char(end_date, 'YYYY-MM') AS end_month
    FROM experiences
    ORDER BY (end_date IS NULL) DESC, start_date DESC, end_date DESC`;
  return rows.map(toExperience);
}

/** Public About page. */
export async function listVisibleExperiences(): Promise<Experience[]> {
  return (await listExperiences()).filter((e) => e.isVisible);
}
