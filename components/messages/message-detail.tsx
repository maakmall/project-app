"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowLeft,
  IconCopy,
  IconDotsVertical,
  IconLoader2,
  IconMail,
  IconMailOpened,
  IconSend,
  IconTrash,
} from "@tabler/icons-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteMessage, setMessageRead } from "@/lib/messages/actions";
import type { Message } from "@/lib/messages/queries";
import { formatDayLabel, formatFullDate, formatTime } from "./format";
import { MessageAvatar } from "./message-avatar";

function replyHref(message: Message, text: string): string {
  const quoted = message.body
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");
  const body = `${text.trim() ? `${text.trim()}\n\n` : ""}On ${formatFullDate(message.createdAt)}, ${message.name} wrote:\n${quoted}`;
  const params = new URLSearchParams({ subject: "Re: Your message on Akmal Dev", body });
  return `mailto:${encodeURIComponent(message.email)}?${params.toString().replace(/\+/g, "%20")}`;
}

export function MessageDetail({ message, backHref }: { message: Message; backHref: string }) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const markedRef = useRef<string | null>(null);

  // Opening an unread message marks it as read.
  useEffect(() => {
    if (message.readAt || markedRef.current === message.id) return;
    markedRef.current = message.id;
    setMessageRead(message.id, true).catch(() => {});
  }, [message.id, message.readAt]);

  function markUnread() {
    startTransition(async () => {
      const res = await setMessageRead(message.id, false);
      if (res.error) return void toast.error(res.error);
      toast.success(res.success);
      router.push(backHref, { scroll: false });
    });
  }

  function remove() {
    startTransition(async () => {
      const res = await deleteMessage(message.id);
      setConfirmOpen(false);
      if (res.error) return void toast.error(res.error);
      toast.success(res.success);
      router.replace(backHref, { scroll: false });
    });
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(message.email);
      toast.success("Email copied.");
    } catch {
      toast.error("Couldn't copy the email.");
    }
  }

  function sendReply(e: React.FormEvent) {
    e.preventDefault();
    window.location.href = replyHref(message, reply);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Conversation header */}
      <header className="flex items-center gap-3 border-b px-3 py-2.5">
        <Button asChild variant="ghost" size="icon" className="size-8 md:hidden">
          <Link href={backHref} scroll={false} aria-label="Back to messages">
            <IconArrowLeft />
          </Link>
        </Button>
        <MessageAvatar name={message.name} email={message.email} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{message.name}</p>
          <a href={`mailto:${message.email}`} className="text-muted-foreground block truncate text-xs hover:underline">
            {message.email}
          </a>
        </div>
        <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
          <a href={replyHref(message, "")}>
            <IconMail />
            Reply by email
          </a>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 cursor-pointer" aria-label="More actions" disabled={pending}>
              {pending ? <IconLoader2 className="animate-spin" /> : <IconDotsVertical />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild className="sm:hidden">
              <a href={replyHref(message, "")}>
                <IconMail />
                Reply by email
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={copyEmail}>
              <IconCopy />
              Copy email
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={markUnread}>
              <IconMailOpened />
              Mark as unread
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
              <IconTrash />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Conversation */}
      <div className="bg-muted/40 min-h-0 flex-1 overflow-y-auto px-3 py-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <div className="flex justify-center">
            <span className="bg-background text-muted-foreground rounded-full border px-3 py-1 text-xs shadow-xs" suppressHydrationWarning>
              {formatDayLabel(message.createdAt)}
            </span>
          </div>
          <div className="flex items-end gap-2">
            <MessageAvatar name={message.name} email={message.email} className="hidden size-8 text-xs sm:flex" />
            <div className="bg-background max-w-[85%] rounded-2xl rounded-bl-sm border px-4 py-2.5 shadow-xs sm:max-w-[75%]">
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.body}</p>
              <time
                dateTime={message.createdAt}
                title={formatFullDate(message.createdAt)}
                className="text-muted-foreground mt-1 block text-right text-[11px] tabular-nums"
                suppressHydrationWarning
              >
                {formatTime(message.createdAt)}
              </time>
            </div>
          </div>
          <p className="text-muted-foreground text-center text-xs">Sent from the Contact page</p>
        </div>
      </div>

      {/* Composer: replies go out through the mail app */}
      <form onSubmit={sendReply} className="flex items-end gap-2 border-t p-3">
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          placeholder={`Reply to ${message.name.split(" ")[0]} by email...`}
          aria-label="Reply"
          className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 max-h-40 min-h-10 flex-1 resize-none rounded-2xl border bg-transparent px-4 py-2 text-sm shadow-xs outline-none field-sizing-content focus-visible:ring-[3px]"
        />
        <Button type="submit" size="icon" className="size-10 shrink-0 cursor-pointer rounded-full" aria-label="Open reply in email app">
          <IconSend />
        </Button>
      </form>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this message?</DialogTitle>
            <DialogDescription>
              The message from {message.name} will be removed permanently. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" className="cursor-pointer" disabled={pending}>
                Cancel
              </Button>
            </DialogClose>
            <Button variant="destructive" className="cursor-pointer" onClick={remove} disabled={pending}>
              {pending ? <IconLoader2 className="animate-spin" /> : <IconTrash />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function EmptyConversation({ total }: { total: number }) {
  return (
    <div className="bg-muted/40 text-muted-foreground flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <div className="bg-background flex size-16 items-center justify-center rounded-full border shadow-xs">
        <IconMail className="size-7" stroke={1.5} />
      </div>
      <div>
        <p className="text-foreground font-medium">{total ? "Select a message" : "No messages yet"}</p>
        <p className="text-sm">
          {total ? "Choose a conversation from the list to read it." : "Messages sent from the Contact page will show up here."}
        </p>
      </div>
    </div>
  );
}
