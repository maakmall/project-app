import Link from "next/link";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconCircleCheck,
  IconInfoCircle,
  IconShieldCheck,
  IconShieldX,
  type Icon,
} from "@tabler/icons-react";

import { MessageAvatar } from "@/components/messages/message-avatar";
import { formatListDate } from "@/components/messages/format";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { LoginAttempt, RecentMessage, SignInActivity, SkillUsage } from "@/lib/dashboard/queries";
import { cn } from "@/lib/utils";

const TZ = "Asia/Jakarta";

/** "5 min ago", "3 hours ago", "2 days ago", or a date for anything older than a month. */
export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.round((now - Date.parse(iso)) / 1000);
  if (seconds < 60) return "just now";
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  const days = Math.round(hours / 24);
  if (days < 30) return rtf.format(-days, "day");
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, dateStyle: "medium" }).format(new Date(iso));
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function ViewAll({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm font-medium"
    >
      {label}
      <IconArrowRight className="size-4" />
    </Link>
  );
}

/* ---------- Stat cards ---------- */

export function StatCard({
  href,
  label,
  value,
  icon: IconComp,
  hint,
}: {
  href: string;
  label: string;
  value: React.ReactNode;
  icon: Icon;
  hint: React.ReactNode;
}) {
  return (
    <Link href={href} className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card className="@container/card h-full gap-3 py-5 shadow-xs transition-colors group-hover:border-foreground/20">
        <CardHeader className="px-5">
          <CardDescription className="flex items-center gap-2">
            <IconComp className="size-4" />
            {label}
          </CardDescription>
          <CardTitle className="text-3xl font-semibold tabular-nums">{value}</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground px-5 text-sm">{hint}</CardContent>
      </Card>
    </Link>
  );
}

/* ---------- Recent messages ---------- */

export function RecentMessages({ messages, unread }: { messages: RecentMessage[]; unread: number }) {
  return (
    <Card className="gap-4 shadow-xs">
      <CardHeader>
        <CardTitle>Recent messages</CardTitle>
        <CardDescription>{unread ? `${plural(unread, "unread message")}` : "You're all caught up"}</CardDescription>
        <CardAction>
          <ViewAll href="/dashboard/messages" />
        </CardAction>
      </CardHeader>
      <CardContent className="px-3">
        {messages.length === 0 ? (
          <p className="text-muted-foreground px-3 py-8 text-center text-sm">
            No messages yet. They show up here when someone uses the Contact page.
          </p>
        ) : (
          <ul className="flex flex-col">
            {messages.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/dashboard/messages?id=${m.id}`}
                  className="hover:bg-muted/60 flex items-start gap-3 rounded-lg px-3 py-2.5"
                >
                  <MessageAvatar name={m.name} email={m.email} className="size-9 text-xs" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={cn("truncate text-sm", m.readAt ? "font-medium" : "font-semibold")}>
                        {m.name}
                      </span>
                      {!m.readAt && <span className="bg-primary size-2 shrink-0 rounded-full" aria-label="Unread" />}
                      <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                        {formatListDate(m.createdAt)}
                      </span>
                    </div>
                    <p className="text-muted-foreground line-clamp-1 text-sm">{m.preview}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------- Needs attention ---------- */

export type AttentionItem = { tone: "warning" | "info"; text: string; href: string };

const TONE: Record<AttentionItem["tone"], { icon: Icon; className: string }> = {
  warning: { icon: IconAlertTriangle, className: "text-amber-600 dark:text-amber-400" },
  info: { icon: IconInfoCircle, className: "text-sky-600 dark:text-sky-400" },
};

export function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <Card className="gap-4 shadow-xs">
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
        <CardDescription>Things to tidy up on your portfolio</CardDescription>
      </CardHeader>
      <CardContent className="px-3">
        {items.length === 0 ? (
          <div className="text-muted-foreground flex flex-col items-center gap-2 px-3 py-8 text-center text-sm">
            <IconCircleCheck className="size-6 text-emerald-600 dark:text-emerald-400" />
            Everything looks good.
          </div>
        ) : (
          <ul className="flex flex-col">
            {items.map((item) => {
              const { icon: ToneIcon, className } = TONE[item.tone];
              return (
                <li key={item.text}>
                  <Link href={item.href} className="hover:bg-muted/60 flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm">
                    <ToneIcon className={cn("mt-0.5 size-4 shrink-0", className)} />
                    <span className="flex-1">{item.text}</span>
                    <IconArrowRight className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------- Skill usage ---------- */

export function SkillUsageCard({ skills, totalApps }: { skills: SkillUsage[]; totalApps: number }) {
  const max = Math.max(1, ...skills.map((s) => s.count));
  return (
    <Card className="gap-4 shadow-xs">
      <CardHeader>
        <CardTitle>Most used skills</CardTitle>
        <CardDescription>Across {plural(totalApps, "application")}</CardDescription>
        <CardAction>
          <ViewAll href="/dashboard/skills" />
        </CardAction>
      </CardHeader>
      <CardContent>
        {skills.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            Link skills to your applications to see them here.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {skills.map((s) => (
              <li key={s.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-muted-foreground tabular-nums">{plural(s.count, "app")}</span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-full">
                  <div className="bg-primary h-full rounded-full" style={{ width: `${(s.count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------- Sign-in activity ---------- */

function AttemptRow({ attempt }: { attempt: LoginAttempt }) {
  const IconComp = attempt.success ? IconShieldCheck : IconShieldX;
  return (
    <li className="flex items-start gap-3 py-2 text-sm">
      <IconComp
        className={cn(
          "mt-0.5 size-4 shrink-0",
          attempt.success ? "text-emerald-600 dark:text-emerald-400" : "text-destructive",
        )}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate">
          {attempt.success ? "Signed in" : "Failed sign-in"}
          <span className="text-muted-foreground"> · {attempt.email}</span>
        </p>
        <p className="text-muted-foreground truncate text-xs">{attempt.ip ?? "Unknown IP"}</p>
      </div>
      <span className="text-muted-foreground shrink-0 text-xs">{timeAgo(attempt.createdAt)}</span>
    </li>
  );
}

export function SignInActivityCard({ activity }: { activity: SignInActivity }) {
  return (
    <Card className="gap-4 shadow-xs">
      <CardHeader>
        <CardTitle>Sign-in activity</CardTitle>
        <CardDescription>
          {activity.lastSuccess ? `Last sign-in ${timeAgo(activity.lastSuccess)}` : "No sign-ins recorded yet"}
        </CardDescription>
        <CardAction>
          <ViewAll href="/dashboard/account" label="Account" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: "Active sessions", value: activity.activeSessions },
            { label: "Failed · 24h", value: activity.failed24h, alert: activity.failed24h > 0 },
            { label: "Failed · 7d", value: activity.failed7d },
          ].map((s) => (
            <div key={s.label} className="bg-muted/50 rounded-lg px-2 py-2.5">
              <div className={cn("text-lg font-semibold tabular-nums", s.alert && "text-destructive")}>{s.value}</div>
              <div className="text-muted-foreground text-xs">{s.label}</div>
            </div>
          ))}
        </div>
        {activity.recent.length > 0 && (
          <ul className="divide-y">
            {activity.recent.map((a) => (
              <AttemptRow key={a.id} attempt={a} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** " (+2 vs last week)", hidden when both weeks are empty. */
export function WeekDelta({ current, previous }: { current: number; previous: number }) {
  if (current === 0 && previous === 0) return null;
  const diff = current - previous;
  return (
    <span className={cn(diff > 0 && "text-emerald-600 dark:text-emerald-400", diff < 0 && "text-amber-600 dark:text-amber-400")}>
      {" "}({diff > 0 ? "+" : ""}
      {diff} vs last week)
    </span>
  );
}
