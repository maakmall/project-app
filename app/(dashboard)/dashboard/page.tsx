import { SectionCards } from "@/components/section-cards";
import { requireUser } from "@/lib/auth/dal";

export default async function Page() {
  await requireUser();

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <SectionCards />
    </div>
  );
}
