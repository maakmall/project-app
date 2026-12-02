import "server-only";
import { sql } from "@/lib/db";

export type MessageSummary = {
  id: string;
  name: string;
  email: string;
  preview: string;
  readAt: string | null;
  createdAt: string;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

export type MessageFilter = "all" | "unread";

const LIST_LIMIT = 200;

/** Newest first. `q` matches name, email or message text. */
export async function listMessages(q: string, filter: MessageFilter): Promise<MessageSummary[]> {
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const rows = await sql`
    SELECT id, name, email, left(body, 160) AS preview, read_at, created_at
    FROM messages
    WHERE (${q} = '' OR name ILIKE ${pattern} OR email::text ILIKE ${pattern} OR body ILIKE ${pattern})
      AND (${filter} <> 'unread' OR read_at IS NULL)
    ORDER BY created_at DESC
    LIMIT ${LIST_LIMIT}`;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    preview: r.preview,
    readAt: r.read_at ? new Date(r.read_at).toISOString() : null,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isMessageId(id: unknown): id is string {
  return typeof id === "string" && UUID_RE.test(id);
}

export async function getMessage(id: string): Promise<Message | null> {
  if (!isMessageId(id)) return null;
  const [r] = await sql`SELECT id, name, email, body, read_at, created_at FROM messages WHERE id = ${id}`;
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    body: r.body,
    readAt: r.read_at ? new Date(r.read_at).toISOString() : null,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

export async function countUnreadMessages(): Promise<number> {
  const [r] = await sql`SELECT count(*)::int AS n FROM messages WHERE read_at IS NULL`;
  return r?.n ?? 0;
}
