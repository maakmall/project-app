import CoverLetter from "@/components/cover-letter";
import { requireUser } from "@/lib/auth/dal";

export default async function Page() {
  await requireUser();

  return (
    <div className="flex flex-1 flex-col p-4 gap-6">
      <CoverLetter />
    </div>
  );
}
