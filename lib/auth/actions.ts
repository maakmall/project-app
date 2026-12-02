"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { sql } from "@/lib/db";
import { burnPasswordCheck, verifyPassword } from "./password";
import { createSession, deleteSession, getClientIp } from "./session";

const LoginSchema = z.object({
  email: z.email({ error: "Masukkan email yang valid." }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Password wajib diisi." }),
});

export type LoginState =
  | {
      error?: string;
      fieldErrors?: { email?: string[]; password?: string[] };
      email?: string;
    }
  | undefined;

const MAX_FAILED_PER_EMAIL = 5;
const MAX_FAILED_PER_IP = 20;

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : "/dashboard";
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = String(formData.get("email") ?? "");
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, email: rawEmail };
  }
  const { email, password } = parsed.data;
  const ip = await getClientIp();

  // Throttle brute force: failed attempts in the last 15 minutes, per email and per IP.
  const [counts] = await sql`
    SELECT
      count(*) FILTER (WHERE email = ${email}) AS by_email,
      count(*) FILTER (WHERE ip_address = ${ip}) AS by_ip
    FROM login_attempts
    WHERE NOT success AND created_at > now() - interval '15 minutes'
  `;
  if (
    Number(counts.by_email) >= MAX_FAILED_PER_EMAIL ||
    Number(counts.by_ip) >= MAX_FAILED_PER_IP
  ) {
    return { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit.", email: rawEmail };
  }

  const [user] = await sql`
    SELECT id, password_hash FROM users WHERE email = ${email} AND is_active
  `;
  let ok = false;
  if (user) {
    ok = await verifyPassword(password, user.password_hash);
  } else {
    await burnPasswordCheck(password);
  }

  await sql`INSERT INTO login_attempts (email, ip_address, success) VALUES (${email}, ${ip}, ${ok})`;

  if (!ok) {
    return { error: "Email atau password salah.", email: rawEmail };
  }

  await sql`UPDATE users SET last_login_at = now() WHERE id = ${user.id}`;
  // Housekeeping so the tables stay small.
  await sql`DELETE FROM sessions WHERE expires_at < now()`;
  await sql`DELETE FROM login_attempts WHERE created_at < now() - interval '30 days'`;

  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
