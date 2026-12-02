import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";

import { ApplicationForm } from "@/components/applications/application-form";
import { listApplications } from "@/lib/applications/queries";
import { requireUser } from "@/lib/auth/dal";
import { listSkills } from "@/lib/skills/queries";

export const metadata: Metadata = { title: "New application" };

export default async function NewApplicationPage() {
  await requireUser();
  const [skills, applications] = await Promise.all([listSkills(), listApplications()]);
  const nextOrder = applications.reduce((max, a) => Math.max(max, a.sortOrder), 0) + 10;

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <Link href="/dashboard/applications" className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm">
          <IconArrowLeft className="size-4" /> Applications
        </Link>
        <h2 className="text-2xl font-semibold tracking-tight">New application</h2>
      </div>
      <ApplicationForm application={null} skills={skills} defaultOrder={nextOrder} />
    </div>
  );
}
