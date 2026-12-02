"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  IconBrandGithub,
  IconDots,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconPencil,
  IconPhoto,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { toast } from "sonner";

import type { Application } from "@/lib/applications/queries";
import { deleteApplication, setApplicationVisible } from "@/lib/applications/actions";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ApplicationList({ applications }: { applications: Application[] }) {
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<Application | null>(null);
  const [pending, startTransition] = useTransition();

  const q = query.trim().toLowerCase();
  const shown = applications.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.skills.some((s) => s.name.toLowerCase().includes(q)),
  );

  function toggleVisible(app: Application) {
    startTransition(async () => {
      const res = await setApplicationVisible(app.id, !app.isVisible);
      if (res.error) toast.error(res.error);
      else toast.success(res.success);
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      const res = await deleteApplication(deleting.id);
      if (res.error) toast.error(res.error);
      else toast.success(res.success);
      setDeleting(null);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <IconSearch className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or skill"
            className="pl-8"
            aria-label="Search applications"
          />
        </div>
        <p className="text-muted-foreground text-sm sm:ml-auto">
          {applications.length} application{applications.length === 1 ? "" : "s"} ·{" "}
          {applications.filter((a) => a.isVisible).length} visible
        </p>
        <Button asChild className="cursor-pointer">
          <Link href="/dashboard/applications/new">
            <IconPlus className="size-4" /> New application
          </Link>
        </Button>
      </div>

      {shown.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center text-sm">
          {applications.length === 0 ? "No applications yet. Create your first one." : "No applications match your search."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((app) => (
            <article
              key={app.id}
              className={cn("bg-card group flex flex-col overflow-hidden rounded-xl border", !app.isVisible && "opacity-60")}
            >
              <Link href={`/dashboard/applications/${app.id}`} className="bg-muted relative block aspect-video overflow-hidden border-b">
                {app.imageUrl ? (
                  <Image
                    src={app.imageUrl}
                    alt={`${app.name} preview`}
                    fill
                    sizes="(min-width: 1536px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <span className="text-muted-foreground absolute inset-0 grid place-items-center">
                    <IconPhoto className="size-8" />
                  </span>
                )}
                <span className="absolute top-2 left-2 flex gap-1.5">
                  {!app.isVisible && <Badge variant="secondary">Hidden</Badge>}
                  {app.isOpenSource && <Badge variant="secondary">Open source</Badge>}
                </span>
              </Link>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{app.name}</h3>
                    <p className="text-muted-foreground line-clamp-2 text-sm">{app.description || "No description."}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8 cursor-pointer" aria-label={`Actions for ${app.name}`}>
                        <IconDots className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild className="cursor-pointer">
                        <Link href={`/dashboard/applications/${app.id}`}>
                          <IconPencil /> Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="cursor-pointer" disabled={pending} onSelect={() => toggleVisible(app)}>
                        {app.isVisible ? <IconEyeOff /> : <IconEye />}
                        {app.isVisible ? "Hide from Projects page" : "Show on Projects page"}
                      </DropdownMenuItem>
                      {app.previewUrl && (
                        <DropdownMenuItem asChild className="cursor-pointer">
                          <a href={app.previewUrl} target="_blank" rel="noopener noreferrer">
                            <IconExternalLink /> Open preview
                          </a>
                        </DropdownMenuItem>
                      )}
                      {app.repository && (
                        <DropdownMenuItem asChild className="cursor-pointer">
                          <a href={app.repository} target="_blank" rel="noopener noreferrer">
                            <IconBrandGithub /> Open repository
                          </a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" className="cursor-pointer" onSelect={() => setDeleting(app)}>
                        <IconTrash /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {app.skills.length ? (
                    app.skills.map((s) => (
                      <Badge key={s.id} variant="outline" className="font-mono">
                        {s.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-xs">No skills linked</span>
                  )}
                </div>
                <p className="text-muted-foreground text-xs">Order {app.sortOrder}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "application"}?`}
        description="Its image is deleted from storage too. This can't be undone."
        pending={pending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
