import type { Metadata } from "next";

import { CertificationManager } from "@/components/biodata/certification-manager";
import { requireUser } from "@/lib/auth/dal";
import { listCertifications } from "@/lib/certifications/queries";

export const metadata: Metadata = { title: "Certifications" };

export default async function CertificationsPage() {
  await requireUser();
  const certifications = await listCertifications();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Certifications</h2>
        <p className="text-muted-foreground text-sm">Certificates and credentials shown on the About page.</p>
      </div>
      <CertificationManager certifications={certifications} />
    </div>
  );
}
