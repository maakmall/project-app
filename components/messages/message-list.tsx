"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconChecks, IconInbox, IconLoader2, IconSearch, IconX } from "@tabler/icons-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { markAllMessagesRead } from "@/lib/messages/actions";
import type { MessageFilter, MessageSummary } from "@/lib/messages/queries";
import { formatListDate, messagesHref } from "./format";
import { MessageAvatar } from "./message-avatar";

export function MessageList({
  messages,
  selectedId,
  q,
  filter,
  unreadCount,
}: {
  messages: MessageSummary[];
  selectedId?: string;
  q: string;
  filter: MessageFilter;
  unreadCount: number;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(q);
  const [searching, startSearch] = useTransition();
  const [marking, startMarking] = useTransition();

  // Debounced search: keep the URL as the source of truth.
  useEffect(() => {
    if (query.trim() === q) return;
    const t = setTimeout(() => {
      startSearch(() => router.replace(messagesHref({ id: selectedId, q: query.trim(), filter }), { scroll: false }));
    }, 300);
    return () => clearTimeout(t);
  }, [query, q, filter, selectedId, router]);

  function markAll() {
    startMarking(async () => {
      const res = await markAllMessagesRead();
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    });
  }

  const tabs: { value: MessageFilter; label: string; count?: number }[] = [
    { value: "all", label: "All" },
    { value: "unread", label: "Unread", count: unreadCount },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 border-b p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight">Messages</h2>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 cursor-pointer"
                onClick={markAll}
                disabled={marking || unreadCount === 0}
                aria-label="Mark all as read"
              >
                {marking ? <IconLoader2 className="animate-spin" /> : <IconChecks />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Mark all as read</TooltipContent>
          </Tooltip>
        </div>
        <div className="relative">
          <IconSearch className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email or message"
            aria-label="Search messages"
            className="h-9 pr-8 pl-8"
          />
          {searching ? (
            <IconLoader2 className="text-muted-foreground absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin" />
          ) : query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer"
            >
              <IconX className="size-4" />
            </button>
          ) : null}
        </div>
        <div className="bg-muted inline-flex rounded-lg p-0.5 text-sm" role="tablist">
          {tabs.map((t) => (
            <Link
              key={t.value}
              role="tab"
              aria-selected={filter === t.value}
              href={messagesHref({ id: selectedId, q, filter: t.value })}
              scroll={false}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors",
                filter === t.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {t.count ? (
                <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-[11px] leading-4 tabular-nums">
                  {t.count}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-2 p-8 text-center text-sm">
            <IconInbox className="size-10 opacity-50" stroke={1.5} />
            {q ? <p>No messages match “{q}”.</p> : filter === "unread" ? <p>You&apos;re all caught up.</p> : <p>No messages yet.</p>}
          </div>
        ) : (
          <ul className="divide-y">
            {messages.map((m) => {
              const active = m.id === selectedId;
              const unread = !m.readAt;
              return (
                <li key={m.id}>
                  <Link
                    href={messagesHref({ id: m.id, q, filter })}
                    prefetch={false}
                    scroll={false}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex gap-3 px-3 py-3 transition-colors",
                      active ? "bg-accent" : "hover:bg-muted/60",
                    )}
                  >
                    <MessageAvatar name={m.name} email={m.email} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className={cn("truncate text-sm", unread ? "font-semibold" : "font-medium")}>{m.name}</p>
                        <time
                          dateTime={m.createdAt}
                          className={cn("shrink-0 text-xs tabular-nums", unread ? "text-primary font-semibold" : "text-muted-foreground")}
                          suppressHydrationWarning
                        >
                          {formatListDate(m.createdAt)}
                        </time>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2">
                        <p className={cn("line-clamp-1 flex-1 text-sm", unread ? "text-foreground" : "text-muted-foreground")}>
                          {m.preview}
                        </p>
                        {unread ? <span className="bg-primary size-2 shrink-0 rounded-full" aria-label="Unread" /> : null}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
