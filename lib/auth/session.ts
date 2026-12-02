import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { sql } from "@/lib/db";

export const SESSION_COOKIE = "session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RENEW_THRESHOLD_MS = SESSION_TTL_MS / 2;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
};

// Only the SHA-256 of the token is stored, so a leaked sessions table can't be replayed.
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getClientIp(): Promise<string | null> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const ip = await getClientIp();
  const userAgent = (await headers()).get("user-agent")?.slice(0, 500) ?? null;

  await sql`
    INSERT INTO sessions (id, user_id, expires_at, ip_address, user_agent)
    VALUES (${hashToken(token)}, ${userId}, ${expiresAt.toISOString()}, ${ip}, ${userAgent})
  `;
  await setSessionCookie(token, expiresAt);
}

/** Returns the logged-in user for the request's cookie, or null. Extends sessions past half their life. */
export async function validateSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const id = hashToken(token);
  const rows = await sql`
    SELECT s.expires_at, u.id, u.name, u.email, u.avatar_url
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ${id} AND s.expires_at > now() AND u.is_active
  `;
  const row = rows[0];
  if (!row) return null;

  if (new Date(row.expires_at).getTime() - Date.now() < RENEW_THRESHOLD_MS) {
    const newExpiry = new Date(Date.now() + SESSION_TTL_MS);
    await sql`UPDATE sessions SET expires_at = ${newExpiry.toISOString()} WHERE id = ${id}`;
    // Cookies are writable only in Server Actions and Route Handlers; during render this is a no-op.
    try {
      await setSessionCookie(token, newExpiry);
    } catch {}
  }

  return { id: row.id, name: row.name, email: row.email, avatarUrl: row.avatar_url };
}

/** Signs the user out everywhere except the current browser (used after a password change). */
export async function deleteOtherSessions(userId: string): Promise<void> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const currentId = token ? hashToken(token) : "";
  await sql`DELETE FROM sessions WHERE user_id = ${userId} AND id <> ${currentId}`;
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await sql`DELETE FROM sessions WHERE id = ${hashToken(token)}`;
  }
  cookieStore.delete(SESSION_COOKIE);
}
