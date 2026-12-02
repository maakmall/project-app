import "server-only";
import { sql } from "@/lib/db";
import { mediaUrl } from "@/lib/media/storage";

export type Skill = {
  id: string;
  name: string;
  icon: string | null; // raw stored value
  iconUrl: string | null;
  isVisible: boolean;
  sortOrder: number;
  usedIn: number; // number of applications that use the skill
};

type Row = Record<string, unknown>;

const toSkill = (r: Row): Skill => ({
  id: String(r.id),
  name: String(r.name),
  icon: (r.icon as string | null) ?? null,
  iconUrl: mediaUrl(r.icon as string | null),
  isVisible: Boolean(r.is_visible),
  sortOrder: Number(r.sort_order),
  usedIn: Number(r.used_in ?? 0),
});

/** Dashboard: every skill. */
export async function listSkills(): Promise<Skill[]> {
  const rows = await sql`
    SELECT s.id, s.name, s.icon, s.is_visible, s.sort_order,
           (SELECT count(*) FROM application_skills a WHERE a.skill_id = s.id)::int AS used_in
    FROM skills s
    ORDER BY s.sort_order, s.name`;
  return rows.map(toSkill);
}

/** Public Skills page: visible skills; usedIn counts only visible applications. */
export async function listVisibleSkills(): Promise<Skill[]> {
  const rows = await sql`
    SELECT s.id, s.name, s.icon, s.is_visible, s.sort_order,
           (SELECT count(*) FROM application_skills a
              JOIN applications ap ON ap.id = a.application_id AND ap.is_visible
             WHERE a.skill_id = s.id)::int AS used_in
    FROM skills s
    WHERE s.is_visible
    ORDER BY s.sort_order, s.name`;
  return rows.map(toSkill);
}
