"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { getClientIp } from "@/lib/auth/session";
import { isMessageId } from "./queries";

export type ContactState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      values?: Record<string, string>;
    }
  | undefined;

const MAX_PER_IP_PER_HOUR = 5;

const ContactSchema = z.object({
  name: z.string().trim().min(1, { error: "Please enter your name." }).max(100, { error: "Name is too long." }),
  email: z.email({ error: "Please enter a valid email address." }).trim().max(254),
  message: z
    .string()
    .trim()
    .min(2, { error: "Please write a message." })
    .max(5000, { error: "Message is too long (max 5000 characters)." }),
});

/** Public: called by the Contact page form. */
export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (String(formData.get("website") ?? "") !== "") {
    return { success: "Thanks! Your message was sent." };
  }

  const parsed = ContactSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const ip = await getClientIp();
  const userAgent = (await headers()).get("user-agent")?.slice(0, 500) ?? null;

  try {
    if (ip) {
      const [recent] = await sql`
        SELECT count(*)::int AS n FROM messages
        WHERE ip_address = ${ip} AND created_at > now() - interval '1 hour'`;
      if ((recent?.n ?? 0) >= MAX_PER_IP_PER_HOUR) {
        return { error: "You've sent several messages already. Please try again later.", values };
      }
    }

    const { name, email, message } = parsed.data;
    await sql`
      INSERT INTO messages (name, email, body, ip_address, user_agent)
      VALUES (${name}, ${email}, ${message}, ${ip}, ${userAgent})`;
  } catch (err) {
    console.error("sendContactMessage failed", err);
    return { error: "Something went wrong. Please try again.", values };
  }

  revalidatePath("/dashboard", "layout");
  return { success: "Thanks! Your message was sent." };
}

/* ---------- Dashboard (login required) ---------- */

export type ActionResult = { success?: string; error?: string };

export async function setMessageRead(id: string, read: boolean): Promise<ActionResult> {
  await requireUser();
  if (!isMessageId(id)) return { error: "Message not found." };
  if (read) {
    await sql`UPDATE messages SET read_at = now() WHERE id = ${id} AND read_at IS NULL`;
  } else {
    await sql`UPDATE messages SET read_at = NULL WHERE id = ${id}`;
  }
  revalidatePath("/dashboard", "layout");
  return { success: read ? "Marked as read." : "Marked as unread." };
}

export async function markAllMessagesRead(): Promise<ActionResult> {
  await requireUser();
  const rows = await sql`UPDATE messages SET read_at = now() WHERE read_at IS NULL RETURNING id`;
  revalidatePath("/dashboard", "layout");
  return { success: rows.length ? `Marked ${rows.length} message${rows.length === 1 ? "" : "s"} as read.` : "No unread messages." };
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  await requireUser();
  if (!isMessageId(id)) return { error: "Message not found." };
  const rows = await sql`DELETE FROM messages WHERE id = ${id} RETURNING id`;
  revalidatePath("/dashboard", "layout");
  return rows.length ? { success: "Message deleted." } : { error: "Message not found." };
}
