"use client";

import { useState } from "react";
import { Send, SendHorizonal, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Same Google Apps Script endpoint used by maakmall.github.io
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwNsTjic5tJ3fES0iJn5W6Ne6bI0GzUAaOH5NDQtTTocYekGpkiI9czarDK6uaD2l6zQg/exec";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");

    try {
      await fetch(SCRIPT_URL, { method: "POST", body: new FormData(form) });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <Input name="name" placeholder="Name" required className="h-11" />
      <Input
        name="email"
        type="email"
        placeholder="Email"
        required
        className="h-11"
      />
      <textarea
        name="message"
        rows={5}
        placeholder="Message"
        required
        className="placeholder:text-muted-foreground border-input w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm resize-none"
      />
      <div className="flex items-center justify-end gap-4">
        {status === "sent" && (
          <p className="text-sm text-green-700">Thanks! Your message was sent.</p>
        )}
        {status === "error" && (
          <p className="text-sm text-red-600">
            Something went wrong. Please try again.
          </p>
        )}
        <Button
          type="submit"
          className="rounded-full"
          disabled={status === "sending"}
        >
          {status === "sent" ? (
            <Check />
          ) : status === "sending" ? (
            <SendHorizonal className="animate-pulse" />
          ) : (
            <Send />
          )}
          {status === "sending" ? "Sending..." : "Send"}
        </Button>
      </div>
    </form>
  );
}
