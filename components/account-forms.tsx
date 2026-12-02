"use client";

import { useActionState } from "react";
import { IconLoader2 } from "@tabler/icons-react";

import { changePassword, updateProfile, type FormState } from "@/lib/account/actions";
import { updateContactInfo, type ContactFormState } from "@/lib/contact/actions";
import type { ContactInfo } from "@/lib/contact/queries";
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
import { PasswordInput } from "@/components/ui/password-input";
import { useActionToast } from "@/hooks/use-action-toast";

function Field({
  id,
  name,
  label,
  error,
  hint,
  type,
  ...input
}: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string[]; hint?: string }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {type === "password" ? (
        <PasswordInput id={id} name={name ?? id} aria-invalid={!!error} {...input} />
      ) : (
        <Input id={id} name={name ?? id} type={type} aria-invalid={!!error} {...input} />
      )}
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
  useActionToast(state);
  const values = state?.values ?? { name, email };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your name and the email you use to sign in.</CardDescription>
      </CardHeader>
      <form action={action} noValidate className="flex flex-1 flex-col">
        <CardContent className="grid gap-4">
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
        <CardFooter className="mt-auto justify-end pt-6">
          <SubmitButton pending={pending}>Save profile</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, undefined);
  useActionToast(state);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          Changing your password signs you out on every other device.
        </CardDescription>
      </CardHeader>
      <form action={action} noValidate className="flex flex-1 flex-col">
        <CardContent className="grid gap-4">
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
        <CardFooter className="mt-auto justify-end pt-6">
          <SubmitButton pending={pending}>Change password</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}

export function ContactDetailsForm({ initial }: { initial: ContactInfo }) {
  const [state, action, pending] = useActionState<ContactFormState, FormData>(
    updateContactInfo,
    undefined,
  );
  useActionToast(state);
  const values = state?.values ?? initial;
  const errors = state?.fieldErrors;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Contact</CardTitle>
        <CardDescription>
          Shown on the public Contact page. Leave a field empty to hide it.
        </CardDescription>
      </CardHeader>
      <form action={action} noValidate className="flex flex-1 flex-col">
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field
            id="contactEmail"
            name="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            defaultValue={values.email}
            error={errors?.email}
          />
          <Field
            id="instagram"
            label="Instagram username"
            placeholder="username"
            defaultValue={values.instagram}
            error={errors?.instagram}
            hint="instagram.com/username"
          />
          <Field
            id="linkedin"
            label="LinkedIn username"
            placeholder="username"
            defaultValue={values.linkedin}
            error={errors?.linkedin}
            hint="linkedin.com/in/username"
          />
          <Field
            id="github"
            label="GitHub username"
            placeholder="username"
            defaultValue={values.github}
            error={errors?.github}
            hint="github.com/username"
          />
        </CardContent>
        <CardFooter className="mt-auto justify-end pt-6">
          <SubmitButton pending={pending}>Save contact</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}
