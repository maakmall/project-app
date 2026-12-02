import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Login",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
      ? next
      : undefined;

  if (await getCurrentUser()) {
    redirect(safeNext ?? "/dashboard");
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-6">
      <LoginForm next={safeNext} />
    </main>
  );
}
