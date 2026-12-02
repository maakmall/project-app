"use client";

import { useActionState } from "react";
import { IconAlertCircle, IconCircleCheck, IconLoader2 } from "@tabler/icons-react";

import { changePassword, updateProfile, type FormState } from "@/lib/account/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Status({ state }: { state: FormState }) {
  if (state?.success) {
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400"
      >
        <IconCircleCheck className="size-4 shrink-0" />
        <span>{state.success}</span>
      </div>
    );
  }
  if (state?.error) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        <IconAlertCircle className="size-4 shrink-0" />
        <span>{state.error}</span>
      </div>
    );
  }
  return null;
}

function Field({
  id,
  name,
  label,
  error,
  hint,
  ...input
}: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string[]; hint?: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={name ?? id} aria-invalid={!!error} {...input} />
      {error ? (
        <p className="text-sm text-destructive">{error[0]}</p>
      ) : hint ? (
        <p className="text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" className="cursor-pointer" disabled={pending}>
      {pending ? <IconLoader2 className="size-4 animate-spin" /> : null}
      {pending ? "Saving..." : children}
    </Button>
  );
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, undefined);
  const values = state?.values ?? { name, email };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your name and the email you use to sign in.</CardDescription>
      </CardHeader>
      <form action={action} noValidate>
        <CardContent className="grid gap-4">
          <Status state={state} />
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            defaultValue={values.name}
            error={state?.fieldErrors?.name}
            required
          />
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            defaultValue={values.email}
            error={state?.fieldErrors?.email}
            required
          />
          <Field
            id="profileCurrentPassword"
            name="currentPassword"
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={state?.fieldErrors?.currentPassword}
            hint="Only needed when you change your email."
          />
        </CardContent>
        <CardFooter className="mt-6 justify-end">
          <SubmitButton pending={pending}>Save profile</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          Changing your password signs you out on every other device.
        </CardDescription>
      </CardHeader>
      <form action={action} noValidate>
        <CardContent className="grid gap-4">
          <Status state={state} />
          <Field
            id="currentPassword"
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={state?.fieldErrors?.currentPassword}
            required
          />
          <Field
            id="newPassword"
            label="New password"
            type="password"
            autoComplete="new-password"
            error={state?.fieldErrors?.newPassword}
            hint="At least 12 characters."
            required
          />
          <Field
            id="confirmPassword"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={state?.fieldErrors?.confirmPassword}
            required
          />
        </CardContent>
        <CardFooter className="mt-6 justify-end">
          <SubmitButton pending={pending}>Change password</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}
