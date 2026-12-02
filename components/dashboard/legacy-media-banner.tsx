"use client";

import { useTransition } from "react";
import { IconCloudUpload, IconLoader2 } from "@tabler/icons-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { moveLegacyMediaToStorage } from "@/lib/media/actions";

/** Shown while some images still come from the site bundle or Simple Icons instead of Neon storage. */
export function LegacyMediaBanner({ count }: { count: number }) {
  const [pending, startTransition] = useTransition();
  if (count === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center">
      <IconCloudUpload className="text-muted-foreground size-5 shrink-0" />
      <p className="text-muted-foreground flex-1 text-sm">
        {count} image{count === 1 ? " is" : "s are"} still served from the site bundle or Simple Icons. Move{" "}
        {count === 1 ? "it" : "them"} to Neon storage so every image is managed in one place.
      </p>
      <Button
        size="sm"
        variant="outline"
        className="cursor-pointer"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await moveLegacyMediaToStorage();
            if (res.error) toast.error(res.error);
            else toast.success(res.success);
          })
        }
      >
        {pending ? <IconLoader2 className="size-4 animate-spin" /> : null}
        {pending ? "Moving..." : "Move to storage"}
      </Button>
    </div>
  );
}
