import { cn } from "@/lib/utils";
import { avatarColor, initials } from "./format";

export function MessageAvatar({ name, email, className }: { name: string; email: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
        avatarColor(email),
        className,
      )}
    >
      {initials(name)}
    </div>
  );
}
