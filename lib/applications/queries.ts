import "server-only";
import { sql } from "@/lib/db";
import { mediaUrl } from "@/lib/media/storage";

export type ApplicationSkill = { id: string; name: string; iconUrl: string | null };

export type Application = {
  id: string;
  name: string;
  description: string;
  repository: string | null;
  isOpenSource: boolean;
  previewUrl: string | null;
  designedBy: string | null;
  image: string | null; // raw stored value
  imageUrl: string | null;
  isVisible: boolean;
  sortOrder: number;
  skills: ApplicationSkill[];
  updatedAt: string;
};

type Row = Record<string, unknown>;

const toApplication = (r: Row): Application => ({
  id: String(r.id),
  name: String(r.name),
  description: String(r.description ?? ""),
  repository: (r.repository as string | null) ?? null,
  isOpenSource: Boolean(r.is_open_source),
  previewUrl: (r.preview_url as string | null) ?? null,
  designedBy: (r.designed_by as string | null) ?? null,
  image: (r.image as string | null) ?? null,
  imageUrl: mediaUrl(r.image as string | null),
  isVisible: Boolean(r.is_visible),
  sortOrder: Number(r.sort_order),
  skills: ((r.skills as { id: string; name: string; icon: string | null }[] | null) ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    iconUrl: mediaUrl(s.icon),
  })),
  updatedAt: new Date(r.updated_at as string).toISOString(),
});

// Skills of each application, in badge order. Hidden skills still show as project tools:
// hiding a skill only removes it from the Skills page.
const skillsJson = sql.unsafe(`
  COALESCE((
    SELECT json_agg(json_build_object('id', s.id, 'name', s.name, 'icon', s.icon) ORDER BY x.position, s.name)
    FROM application_skills x JOIN skills s ON s.id = x.skill_id
    WHERE x.application_id = a.id
  ), '[]'::json) AS skills`);

export async function listApplications(): Promise<Application[]> {
  const rows = await sql`
    SELECT a.*, ${skillsJson}
    FROM applications a
    ORDER BY a.sort_order, a.created_at DESC`;
  return rows.map(toApplication);
}

export async function listVisibleApplications(): Promise<Application[]> {
  const rows = await sql`
    SELECT a.*, ${skillsJson}
    FROM applications a
    WHERE a.is_visible
    ORDER BY a.sort_order, a.created_at DESC`;
  return rows.map(toApplication);
}

export async function getApplication(id: string): Promise<Application | null> {
  const [row] = await sql`SELECT a.*, ${skillsJson} FROM applications a WHERE a.id = ${id}`;
  return row ? toApplication(row) : null;
}

/** Counts rows whose image/icon is still a bundled file or a Simple Icons link. */
export async function countLegacyMedia(): Promise<number> {
  const [row] = await sql`
    SELECT (SELECT count(*) FROM applications WHERE image LIKE '/%' OR image LIKE 'si:%')
         + (SELECT count(*) FROM skills WHERE icon LIKE '/%' OR icon LIKE 'si:%') AS n`;
  return Number(row?.n ?? 0);
}
