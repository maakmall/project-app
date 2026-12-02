import type { Metadata } from "next";

import { ExperienceManager } from "@/components/biodata/experience-manager";
import { requireUser } from "@/lib/auth/dal";
import { listExperiences } from "@/lib/experiences/queries";

export const metadata: Metadata = { title: "Experiences" };

export default async function ExperiencesPage() {
  await requireUser();
  const experiences = await listExperiences();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Experiences</h2>
        <p className="text-muted-foreground text-sm">Work history shown on the About page, current roles first.</p>
      </div>
      <ExperienceManager experiences={experiences} />
    </div>
  );
}
