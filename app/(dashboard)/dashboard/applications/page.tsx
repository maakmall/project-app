import type { Metadata } from "next";

import { ApplicationList } from "@/components/applications/application-list";
import { LegacyMediaBanner } from "@/components/dashboard/legacy-media-banner";
import { countLegacyMedia, listApplications } from "@/lib/applications/queries";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  await requireUser();
  const [applications, legacy] = await Promise.all([listApplications(), countLegacyMedia()]);

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Applications</h2>
        <p className="text-muted-foreground text-sm">Projects shown on the public Projects page.</p>
      </div>
      <LegacyMediaBanner count={legacy} />
      <ApplicationList applications={applications} />
    </div>
  );
}
