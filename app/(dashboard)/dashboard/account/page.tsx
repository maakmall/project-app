import type { Metadata } from "next";

import { PasswordForm, ProfileForm } from "@/components/account-forms";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Account</h2>
        <p className="text-muted-foreground text-sm">Manage the details you use to sign in.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProfileForm name={user.name} email={user.email} />
        </div>
        <div className="lg:col-span-6">
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}
