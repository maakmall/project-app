import type { Metadata } from "next";

import { LegacyMediaBanner } from "@/components/dashboard/legacy-media-banner";
import { SkillManager } from "@/components/skills/skill-manager";
import { countLegacyMedia } from "@/lib/applications/queries";
import { requireUser } from "@/lib/auth/dal";
import { listSkills } from "@/lib/skills/queries";

export const metadata: Metadata = { title: "Skills" };

export default async function SkillsPage() {
  await requireUser();
  const [skills, legacy] = await Promise.all([listSkills(), countLegacyMedia()]);

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Skills</h2>
        <p className="text-muted-foreground text-sm">
          Tools and technologies shown on the Skills page and linked to your applications.
        </p>
      </div>
      <LegacyMediaBanner count={legacy} />
      <SkillManager skills={skills} />
    </div>
  );
}
