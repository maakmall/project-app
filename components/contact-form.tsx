"use client";

import { useActionState } from "react";
import { Send, SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/front/magnetic";
import { Input } from "@/components/ui/input";
import { useActionToast } from "@/hooks/use-action-toast";
import { sendContactMessage, type ContactState } from "@/lib/messages/actions";

// Same Google Apps Script endpoint used by maakmall.github.io (kept as a secondary copy).
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwNsTjic5tJ3fES0iJn5W6Ne6bI0GzUAaOH5NDQtTTocYekGpkiI9czarDK6uaD2l6zQg/exec";

async function submit(prev: ContactState, formData: FormData): Promise<ContactState> {
  const result = await sendContactMessage(prev, formData);
  if (result?.success && !formData.get("website")) {
    fetch(SCRIPT_URL, { method: "POST", body: formData }).catch(() => {});
  }
  return result;
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors ? <p className="text-sm text-red-600 -mt-2">{errors[0]}</p> : null;
}

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(submit, undefined);
  useActionToast(state);
  const values = state?.values;
  const errors = state?.fieldErrors;

  return (
    <form action={action} noValidate className="space-y-4 pt-2">
      {/* Honeypot for bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <Input
        name="name"
        placeholder="Name"
        required
        maxLength={100}
        autoComplete="name"
        defaultValue={values?.name}
        aria-invalid={!!errors?.name}
        className="h-11"
      />
      <FieldError errors={errors?.name} />
      <Input
        name="email"
        type="email"
        placeholder="Email"
        required
        autoComplete="email"
        defaultValue={values?.email}
        aria-invalid={!!errors?.email}
        className="h-11"
      />
      <FieldError errors={errors?.email} />
      <textarea
        name="message"
        rows={5}
        placeholder="Message"
        required
        maxLength={5000}
        defaultValue={values?.message}
        aria-invalid={!!errors?.message}
        className="placeholder:text-muted-foreground border-input w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:border-destructive md:text-sm resize-none"
      />
      <FieldError errors={errors?.message} />
      <div className="flex items-center justify-end gap-4">
        <Magnetic>
          <Button type="submit" className="rounded-full" disabled={pending}>
            {pending ? <SendHorizonal className="animate-pulse" /> : <Send />}
            {pending ? "Sending..." : "Send"}
          </Button>
        </Magnetic>
      </div>
    </form>
  );
}
