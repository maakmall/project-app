import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowLeft } from "@tabler/icons-react";

import { ApplicationForm } from "@/components/applications/application-form";
import { getApplication } from "@/lib/applications/queries";
import { requireUser } from "@/lib/auth/dal";
import { listSkills } from "@/lib/skills/queries";
import { isUlid } from "@/lib/ulid";

export const metadata: Metadata = { title: "Edit application" };

export default async function EditApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  if (!isUlid(id)) notFound();
  const [application, skills] = await Promise.all([getApplication(id), listSkills()]);
  if (!application) notFound();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <Link href="/dashboard/applications" className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm">
          <IconArrowLeft className="size-4" /> Applications
        </Link>
        <h2 className="text-2xl font-semibold tracking-tight">{application.name}</h2>
      </div>
      <ApplicationForm application={application} skills={skills} defaultOrder={application.sortOrder} />
    </div>
  );
}
