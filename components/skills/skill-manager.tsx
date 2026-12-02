"use client";

import { startTransition as startFormTransition, useActionState, useEffect, useState, useTransition } from "react";
import {
  IconDots,
  IconEye,
  IconEyeOff,
  IconLoader2,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { toast } from "sonner";

import type { Skill } from "@/lib/skills/queries";
import { deleteSkill, saveSkill, setSkillVisible, type SkillFormState } from "@/lib/skills/actions";
import { useActionToast } from "@/hooks/use-action-toast";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function SkillIcon({ url, name, className }: { url: string | null; name: string; className?: string }) {
  if (!url) {
    return (
      <span className={cn("bg-muted text-muted-foreground grid place-items-center rounded-md font-mono text-xs font-semibold", className)}>
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" className={cn("object-contain", className)} loading="lazy" />;
}

export function SkillManager({ skills }: { skills: Skill[] }) {
  const [editing, setEditing] = useState<Skill | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Skill | null>(null);
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();

  const shown = skills.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()));
  const nextOrder = skills.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 10;

  function openForm(skill: Skill | null) {
    setEditing(skill);
    setFormOpen(true);
  }

  function toggleVisible(skill: Skill) {
    startTransition(async () => {
      const res = await setSkillVisible(skill.id, !skill.isVisible);
      if (res.error) toast.error(res.error);
      else toast.success(res.success);
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      const res = await deleteSkill(deleting.id);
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
            placeholder="Search skills"
            className="pl-8"
            aria-label="Search skills"
          />
        </div>
        <p className="text-muted-foreground text-sm sm:ml-auto">
          {skills.length} skill{skills.length === 1 ? "" : "s"} · {skills.filter((s) => s.isVisible).length} visible
        </p>
        <Button className="cursor-pointer" onClick={() => openForm(null)}>
          <IconPlus className="size-4" /> Add skill
        </Button>
      </div>

      {shown.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center text-sm">
          {skills.length === 0 ? "No skills yet. Add your first one." : "No skills match your search."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {shown.map((skill) => (
            <div
              key={skill.id}
              className={cn(
                "bg-card flex items-center gap-3 rounded-lg border p-3 transition-opacity",
                !skill.isVisible && "opacity-60",
              )}
            >
              <div className="bg-muted/50 grid size-12 shrink-0 place-items-center rounded-md border">
                <SkillIcon url={skill.iconUrl} name={skill.name} className="size-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{skill.name}</p>
                  {!skill.isVisible && (
                    <Badge variant="outline" className="text-muted-foreground">
                      Hidden
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground text-xs">
                  {skill.usedIn ? `Used in ${skill.usedIn} application${skill.usedIn === 1 ? "" : "s"}` : "Not used yet"}
                  {" · "}Order {skill.sortOrder}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8 cursor-pointer" aria-label={`Actions for ${skill.name}`}>
                    <IconDots className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="cursor-pointer" onSelect={() => openForm(skill)}>
                    <IconPencil /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" disabled={pending} onSelect={() => toggleVisible(skill)}>
                    {skill.isVisible ? <IconEyeOff /> : <IconEye />}
                    {skill.isVisible ? "Hide from Skills page" : "Show on Skills page"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" className="cursor-pointer" onSelect={() => setDeleting(skill)}>
                    <IconTrash /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          {formOpen && (
            <SkillForm
              key={editing?.id ?? "new"}
              skill={editing}
              defaultOrder={nextOrder}
              onDone={() => setFormOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "skill"}?`}
        description={
          deleting?.usedIn
            ? `It will also be removed from ${deleting.usedIn} application${deleting.usedIn === 1 ? "" : "s"}. This can't be undone.`
            : "This can't be undone."
        }
        pending={pending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function SkillForm({
  skill,
  defaultOrder,
  onDone,
}: {
  skill: Skill | null;
  defaultOrder: number;
  onDone: () => void;
}) {
  const [state, action, pending] = useActionState<SkillFormState, FormData>(saveSkill, undefined);
  useActionToast(state);
  const [slug, setSlug] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [removeIcon, setRemoveIcon] = useState(false);

  useEffect(() => {
    if (state?.done) onDone();
  }, [state?.done, onDone]);

  useEffect(() => () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
  }, [filePreview]);

  const slugPreview = slug.trim() ? `https://cdn.simpleicons.org/${encodeURIComponent(slug.trim().toLowerCase())}` : null;
  const preview = filePreview ?? slugPreview ?? (removeIcon ? null : skill?.iconUrl ?? null);
  const err = state?.fieldErrors;

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(e) => {
        // Submit manually so React doesn't reset the fields when validation fails.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startFormTransition(() => action(data));
      }}
    >
      <DialogHeader>
        <DialogTitle>{skill ? "Edit skill" : "Add skill"}</DialogTitle>
        <DialogDescription>Visible skills appear on the public Skills page.</DialogDescription>
      </DialogHeader>

      {skill && <input type="hidden" name="id" value={skill.id} />}

      <div className="grid gap-2">
        <Label htmlFor="skill-name">Name</Label>
        <Input id="skill-name" name="name" defaultValue={skill?.name} placeholder="e.g. Laravel" aria-invalid={!!err?.name} autoFocus />
        {err?.name && <p className="text-destructive text-sm">{err.name[0]}</p>}
      </div>

      <div className="grid gap-2">
        <Label>Icon</Label>
        <div className="flex items-start gap-3">
          <div className="bg-muted/50 grid size-16 shrink-0 place-items-center rounded-md border">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Icon preview" className="size-9 object-contain" />
            ) : (
              <span className="text-muted-foreground text-xs">None</span>
            )}
          </div>
          <div className="grid flex-1 gap-2">
            <Input
              name="iconFile"
              type="file"
              accept="image/svg+xml,image/png,image/webp,image/jpeg,image/gif,image/avif"
              aria-invalid={!!err?.iconFile}
              className="cursor-pointer"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setFilePreview(f ? URL.createObjectURL(f) : null);
              }}
            />
            <Input
              name="simpleIcon"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="or a Simple Icons slug, e.g. laravel"
              aria-invalid={!!err?.simpleIcon}
            />
          </div>
        </div>
        {err?.iconFile ? (
          <p className="text-destructive text-sm">{err.iconFile[0]}</p>
        ) : err?.simpleIcon ? (
          <p className="text-destructive text-sm">{err.simpleIcon[0]}</p>
        ) : (
          <p className="text-muted-foreground text-sm">
            SVG or PNG up to 512 KB, or a slug from{" "}
            <a href="https://simpleicons.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              simpleicons.org
            </a>
            . Either way it is saved to Neon storage.
          </p>
        )}
        {skill?.iconUrl && (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="removeIcon" checked={removeIcon} onCheckedChange={(v) => setRemoveIcon(v === true)} />
            Remove current icon
          </label>
        )}
      </div>

      <div className="grid grid-cols-2 items-end gap-4">
        <div className="grid gap-2">
          <Label htmlFor="skill-order">Order</Label>
          <Input
            id="skill-order"
            name="sortOrder"
            type="number"
            step={1}
            defaultValue={skill?.sortOrder ?? defaultOrder}
            aria-invalid={!!err?.sortOrder}
          />
        </div>
        <label className="flex h-9 items-center gap-2 text-sm">
          <Checkbox name="isVisible" defaultChecked={skill?.isVisible ?? true} />
          Show on Skills page
        </label>
      </div>
      {err?.sortOrder && <p className="text-destructive -mt-2 text-sm">{err.sortOrder[0]}</p>}
      <p className="text-muted-foreground -mt-2 text-xs">Lower numbers come first.</p>

      <DialogFooter>
        <Button type="button" variant="outline" className="cursor-pointer" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" className="cursor-pointer" disabled={pending}>
          {pending ? <IconLoader2 className="size-4 animate-spin" /> : null}
          {pending ? "Saving..." : skill ? "Save changes" : "Add skill"}
        </Button>
      </DialogFooter>
    </form>
  );
}
