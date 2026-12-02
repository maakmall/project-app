import type { Metadata } from "next";

import { EducationManager } from "@/components/biodata/education-manager";
import { requireUser } from "@/lib/auth/dal";
import { listEducations } from "@/lib/educations/queries";

export const metadata: Metadata = { title: "Educations" };

export default async function EducationsPage() {
  await requireUser();
  const educations = await listEducations();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Educations</h2>
        <p className="text-muted-foreground text-sm">Schools and universities shown on the About page.</p>
      </div>
      <EducationManager educations={educations} />
    </div>
  );
}
