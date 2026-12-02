import "server-only";
import { sql } from "@/lib/db";

// Data for the dashboard overview (/dashboard). Days are counted in the owner's time zone.
const TZ = "Asia/Jakarta";
const TREND_DAYS = 90;

export type OverviewCounts = {
  messages: { total: number; unread: number; last7: number; prev7: number; last30: number };
  applications: { total: number; visible: number; openSource: number; withoutImage: number };
  skills: { total: number; visible: number; unused: number };
  experiences: { total: number; visible: number };
  educations: { total: number; visible: number };
  certifications: { total: number; visible: number; expiringSoon: number; expired: number };
  legacyMedia: number;
  contactMissing: string[];
  currentRole: { role: string; company: string } | null;
  lastContentUpdate: string | null;
};

export type TrendPoint = { date: string; messages: number };

export type RecentMessage = {
  id: string;
  name: string;
  email: string;
  preview: string;
  readAt: string | null;
  createdAt: string;
};

export type SkillUsage = { name: string; count: number };

export type LoginAttempt = { id: number; email: string; ip: string | null; success: boolean; createdAt: string };

export type SignInActivity = {
  activeSessions: number;
  failed24h: number;
  failed7d: number;
  lastSuccess: string | null;
  recent: LoginAttempt[];
};

const n = (v: unknown) => Number(v ?? 0);
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

export async function getOverviewCounts(): Promise<OverviewCounts> {
  const [r] = await sql`
    SELECT
      (SELECT count(*) FROM messages)                                                   AS msg_total,
      (SELECT count(*) FROM messages WHERE read_at IS NULL)                             AS msg_unread,
      (SELECT count(*) FROM messages WHERE created_at > now() - interval '7 days')      AS msg_last7,
      (SELECT count(*) FROM messages WHERE created_at <= now() - interval '7 days'
                                       AND created_at > now() - interval '14 days')     AS msg_prev7,
      (SELECT count(*) FROM messages WHERE created_at > now() - interval '30 days')     AS msg_last30,

      (SELECT count(*) FROM applications)                                               AS app_total,
      (SELECT count(*) FROM applications WHERE is_visible)                              AS app_visible,
      (SELECT count(*) FROM applications WHERE is_open_source)                          AS app_oss,
      (SELECT count(*) FROM applications WHERE image IS NULL OR image = '')             AS app_noimg,

      (SELECT count(*) FROM skills)                                                     AS skill_total,
      (SELECT count(*) FROM skills WHERE is_visible)                                    AS skill_visible,
      (SELECT count(*) FROM skills s
         WHERE NOT EXISTS (SELECT 1 FROM application_skills a WHERE a.skill_id = s.id)) AS skill_unused,

      (SELECT count(*) FROM experiences)                                                AS exp_total,
      (SELECT count(*) FROM experiences WHERE is_visible)                               AS exp_visible,
      (SELECT count(*) FROM educations)                                                 AS edu_total,
      (SELECT count(*) FROM educations WHERE is_visible)                                AS edu_visible,
      (SELECT count(*) FROM certifications)                                             AS cert_total,
      (SELECT count(*) FROM certifications WHERE is_visible)                            AS cert_visible,
      (SELECT count(*) FROM certifications
         WHERE is_visible AND expiry_date >= current_date
           AND expiry_date < current_date + 60)                                         AS cert_expiring,
      (SELECT count(*) FROM certifications
         WHERE is_visible AND expiry_date < current_date)                               AS cert_expired,

      (SELECT count(*) FROM applications WHERE image LIKE '/%' OR image LIKE 'si:%')
      + (SELECT count(*) FROM skills WHERE icon LIKE '/%' OR icon LIKE 'si:%')          AS legacy_media,

      (SELECT json_build_object('email', email, 'instagram', instagram,
                                'linkedin', linkedin, 'github', github)
         FROM contact_info WHERE id = 1)                                                AS contact,

      (SELECT json_build_object('role', role, 'company', company) FROM experiences
         WHERE is_visible AND end_date IS NULL
         ORDER BY start_date DESC LIMIT 1)                                              AS cur_role,

      GREATEST(
        (SELECT max(updated_at) FROM applications),
        (SELECT max(updated_at) FROM skills),
        (SELECT max(updated_at) FROM experiences),
        (SELECT max(updated_at) FROM educations),
        (SELECT max(updated_at) FROM certifications),
        (SELECT max(updated_at) FROM contact_info)
      )                                                                                 AS last_update`;

  const contact = (r.contact ?? {}) as Record<string, string | null>;
  const contactMissing = (["email", "github", "linkedin", "instagram"] as const).filter(
    (k) => !contact[k]?.trim(),
  );

  return {
    messages: {
      total: n(r.msg_total),
      unread: n(r.msg_unread),
      last7: n(r.msg_last7),
      prev7: n(r.msg_prev7),
      last30: n(r.msg_last30),
    },
    applications: {
      total: n(r.app_total),
      visible: n(r.app_visible),
      openSource: n(r.app_oss),
      withoutImage: n(r.app_noimg),
    },
    skills: { total: n(r.skill_total), visible: n(r.skill_visible), unused: n(r.skill_unused) },
    experiences: { total: n(r.exp_total), visible: n(r.exp_visible) },
    educations: { total: n(r.edu_total), visible: n(r.edu_visible) },
    certifications: {
      total: n(r.cert_total),
      visible: n(r.cert_visible),
      expiringSoon: n(r.cert_expiring),
      expired: n(r.cert_expired),
    },
    legacyMedia: n(r.legacy_media),
    contactMissing,
    currentRole: r.cur_role ?? null,
    lastContentUpdate: iso(r.last_update),
  };
}

/** Messages received per day for the last 90 days (oldest first, zero-filled). */
export async function getMessageTrend(): Promise<TrendPoint[]> {
  const rows = await sql`
    WITH days AS (
      SELECT generate_series(
        (now() AT TIME ZONE ${TZ})::date - ${TREND_DAYS - 1}::int,
        (now() AT TIME ZONE ${TZ})::date,
        interval '1 day'
      )::date AS day
    )
    SELECT to_char(d.day, 'YYYY-MM-DD') AS day, count(m.id)::int AS n
    FROM days d
    LEFT JOIN messages m ON (m.created_at AT TIME ZONE ${TZ})::date = d.day
    GROUP BY d.day
    ORDER BY d.day`;
  return rows.map((r) => ({ date: r.day, messages: n(r.n) }));
}

export async function getRecentMessages(limit = 5): Promise<RecentMessage[]> {
  const rows = await sql`
    SELECT id, name, email, left(body, 120) AS preview, read_at, created_at
    FROM messages
    ORDER BY created_at DESC
    LIMIT ${limit}`;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    preview: r.preview,
    readAt: iso(r.read_at),
    createdAt: iso(r.created_at)!,
  }));
}

/** Skills ordered by how many applications use them. */
export async function getSkillUsage(limit = 6): Promise<SkillUsage[]> {
  const rows = await sql`
    SELECT s.name::text AS name, count(a.application_id)::int AS n
    FROM skills s
    JOIN application_skills a ON a.skill_id = s.id
    GROUP BY s.id, s.name
    ORDER BY n DESC, s.name
    LIMIT ${limit}`;
  return rows.map((r) => ({ name: r.name, count: n(r.n) }));
}

export async function getSignInActivity(): Promise<SignInActivity> {
  const [[stats], recent] = await Promise.all([
    sql`
      SELECT
        (SELECT count(*) FROM sessions WHERE expires_at > now())                         AS active,
        (SELECT count(*) FROM login_attempts
           WHERE NOT success AND created_at > now() - interval '24 hours')                AS failed24h,
        (SELECT count(*) FROM login_attempts
           WHERE NOT success AND created_at > now() - interval '7 days')                  AS failed7d,
        (SELECT max(created_at) FROM login_attempts WHERE success)                        AS last_success`,
    sql`
      SELECT id, email::text AS email, ip_address, success, created_at
      FROM login_attempts
      ORDER BY created_at DESC
      LIMIT 5`,
  ]);
  return {
    activeSessions: n(stats.active),
    failed24h: n(stats.failed24h),
    failed7d: n(stats.failed7d),
    lastSuccess: iso(stats.last_success),
    recent: recent.map((r) => ({
      id: n(r.id),
      email: r.email,
      ip: r.ip_address,
      success: r.success,
      createdAt: iso(r.created_at)!,
    })),
  };
}
