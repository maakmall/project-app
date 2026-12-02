import type { Metadata } from "next";
import { IconApps, IconBrandHipchat, IconId, IconStack2 } from "@tabler/icons-react";

import { MessageTrendChart } from "@/components/dashboard/message-trend-chart";
import {
  AttentionList,
  type AttentionItem,
  RecentMessages,
  SignInActivityCard,
  SkillUsageCard,
  StatCard,
  WeekDelta,
  timeAgo,
} from "@/components/dashboard/overview";
import { requireUser } from "@/lib/auth/dal";
import {
  getMessageTrend,
  getOverviewCounts,
  getRecentMessages,
  getSignInActivity,
  getSkillUsage,
  type OverviewCounts,
} from "@/lib/dashboard/queries";

export const metadata: Metadata = { title: "Dashboard" };

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "numeric", hour12: false }).format(new Date()));
  if (hour < 5 || hour >= 18) return "Good evening";
  if (hour < 12) return "Good morning";
  return "Good afternoon";
}

function attentionItems(c: OverviewCounts, failed24h: number): AttentionItem[] {
  const items: AttentionItem[] = [];
  if (c.messages.unread)
    items.push({ tone: "warning", text: `${plural(c.messages.unread, "unread message")} waiting for a reply`, href: "/dashboard/messages?filter=unread" });
  if (failed24h)
    items.push({ tone: "warning", text: `${plural(failed24h, "failed sign-in attempt")} in the last 24 hours`, href: "/dashboard/account" });
  if (c.certifications.expired)
    items.push({ tone: "warning", text: `${plural(c.certifications.expired, "visible certification")} ${c.certifications.expired === 1 ? "has" : "have"} expired`, href: "/dashboard/certifications" });
  if (c.certifications.expiringSoon)
    items.push({ tone: "warning", text: `${plural(c.certifications.expiringSoon, "certification")} expiring within 60 days`, href: "/dashboard/certifications" });
  if (c.contactMissing.length)
    items.push({ tone: "warning", text: `Contact info is missing: ${c.contactMissing.join(", ")}`, href: "/dashboard/account" });
  if (c.applications.withoutImage)
    items.push({ tone: "info", text: `${plural(c.applications.withoutImage, "application")} without a preview image`, href: "/dashboard/applications" });
  if (c.legacyMedia)
    items.push({ tone: "info", text: `${plural(c.legacyMedia, "image")} not yet moved to Neon storage`, href: "/dashboard/applications" });

  const emptyBiodata = [
    !c.experiences.visible && { label: "experience", href: "/dashboard/experiences" },
    !c.educations.visible && { label: "education", href: "/dashboard/educations" },
    !c.certifications.visible && { label: "certification", href: "/dashboard/certifications" },
  ].filter((x): x is { label: string; href: string } => Boolean(x));
  if (emptyBiodata.length === 3)
    items.push({ tone: "info", text: "Add experiences, educations or certifications to show your journey on the About page", href: "/dashboard/experiences" });
  else
    for (const b of emptyBiodata)
      items.push({ tone: "info", text: `No visible ${b.label} on the About page yet`, href: b.href });

  if (c.skills.unused)
    items.push({ tone: "info", text: `${plural(c.skills.unused, "skill")} not linked to any application`, href: "/dashboard/skills" });
  return items;
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [counts, trend, recent, skills, signIns] = await Promise.all([
    getOverviewCounts(),
    getMessageTrend(),
    getRecentMessages(5),
    getSkillUsage(6),
    getSignInActivity(),
  ]);
  const { messages, applications, experiences, educations, certifications } = counts;
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const profileTotal = experiences.visible + educations.visible + certifications.visible;

  return (
    <div className="flex flex-col gap-4 p-4 md:gap-6 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {greeting()}, {firstName}
        </h2>
        <p className="text-muted-foreground text-sm">
          Here&apos;s what is happening with your portfolio
          {counts.lastContentUpdate ? ` · content last updated ${timeAgo(counts.lastContentUpdate)}` : ""}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        <StatCard
          href={messages.unread ? "/dashboard/messages?filter=unread" : "/dashboard/messages"}
          label="Unread messages"
          icon={IconBrandHipchat}
          value={messages.unread}
          hint={
            <>
              {plural(messages.last7, "message")} this week
              <WeekDelta current={messages.last7} previous={messages.prev7} /> · {messages.total} total
            </>
          }
        />
        <StatCard
          href="/dashboard/applications"
          label="Applications"
          icon={IconApps}
          value={applications.total}
          hint={`${applications.visible} shown on Projects · ${applications.openSource} open source`}
        />
        <StatCard
          href="/dashboard/skills"
          label="Skills"
          icon={IconStack2}
          value={counts.skills.total}
          hint={`${counts.skills.visible} shown on Skills page${counts.skills.unused ? ` · ${counts.skills.unused} unused` : ""}`}
        />
        <StatCard
          href="/dashboard/experiences"
          label="About page"
          icon={IconId}
          value={profileTotal}
          hint={
            counts.currentRole
              ? `${counts.currentRole.role} at ${counts.currentRole.company}`
              : `${experiences.visible} exp · ${educations.visible} edu · ${certifications.visible} cert`
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 @5xl/main:grid-cols-5">
        <div className="*:h-full @5xl/main:col-span-3">
          <MessageTrendChart data={trend} />
        </div>
        <div className="*:h-full @5xl/main:col-span-2">
          <RecentMessages messages={recent} unread={messages.unread} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 @3xl/main:grid-cols-2 @5xl/main:grid-cols-3">
        <AttentionList items={attentionItems(counts, signIns.failed24h)} />
        <SignInActivityCard activity={signIns} />
        <SkillUsageCard skills={skills} totalApps={applications.total} />
      </div>
    </div>
  );
}
