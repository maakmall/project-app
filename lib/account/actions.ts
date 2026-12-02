"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { deleteOtherSessions } from "@/lib/auth/session";

export type FormState =
  | {
      success?: string;
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      values?: Record<string, string>;
    }
  | undefined;

async function checkCurrentPassword(userId: string, password: string): Promise<boolean> {
  const [row] = await sql`SELECT password_hash FROM users WHERE id = ${userId}`;
  return !!row && (await verifyPassword(password, row.password_hash));
}

const ProfileSchema = z.object({
  name: z.string().trim().min(1, { error: "Name is required." }).max(100, { error: "Name is too long." }),
  email: z.email({ error: "Enter a valid email address." }).trim().toLowerCase(),
  currentPassword: z.string(),
});

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const parsed = ProfileSchema.safeParse({ ...values, currentPassword: formData.get("currentPassword") ?? "" });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }
  const { name, email, currentPassword } = parsed.data;
  const emailChanged = email !== user.email.toLowerCase();

  // Changing the login email needs the current password, so a hijacked session can't take over the account.
  if (emailChanged) {
    if (!currentPassword) {
      return { fieldErrors: { currentPassword: ["Enter your current password to change your email."] }, values };
    }
    if (!(await checkCurrentPassword(user.id, currentPassword))) {
      return { fieldErrors: { currentPassword: ["Current password is incorrect."] }, values };
    }
    const [taken] = await sql`SELECT 1 FROM users WHERE email = ${email} AND id <> ${user.id}`;
    if (taken) {
      return { fieldErrors: { email: ["This email is already used by another account."] }, values };
    }
  }

  await sql`UPDATE users SET name = ${name}, email = ${email} WHERE id = ${user.id}`;
  revalidatePath("/", "layout");
  return { success: "Profile updated.", values: { name, email } };
}

const PasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: "Current password is required." }),
    newPassword: z
      .string()
      .min(12, { error: "Use at least 12 characters." })
      .max(200, { error: "Password is too long." }),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    error: "New password must be different from the current one.",
    path: ["newPassword"],
  });

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = PasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword") ?? "",
    newPassword: formData.get("newPassword") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { currentPassword, newPassword } = parsed.data;

  if (!(await checkCurrentPassword(user.id, currentPassword))) {
    return { fieldErrors: { currentPassword: ["Current password is incorrect."] } };
  }

  const hash = await hashPassword(newPassword);
  await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${user.id}`;
  await deleteOtherSessions(user.id);
  return { success: "Password changed. Other devices have been signed out." };
}
