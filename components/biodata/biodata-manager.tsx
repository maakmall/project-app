"use client";

import { startTransition as startFormTransition, useEffect, useState, useTransition } from "react";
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

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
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

type Result = { success?: string; error?: string };
type Item = { id: string; isVisible: boolean };

/**
 * List + add/edit dialog + hide/delete actions, shared by the Experiences, Educations
 * and Certifications dashboard pages.
 */
export function BiodataManager<T extends Item>({
  items,
  noun,
  plural,
  emptyText,
  title,
  searchText,
  renderItem,
  renderForm,
  setVisible,
  remove,
}: {
  items: T[];
  noun: string; // "experience"
  plural: string; // "experiences"
  emptyText: string;
  title: (item: T) => string;
  searchText: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  renderForm: (item: T | null, onDone: () => void) => React.ReactNode;
  setVisible: (id: string, visible: boolean) => Promise<Result>;
  remove: (id: string) => Promise<Result>;
}) {
  const [editing, setEditing] = useState<T | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();

  const q = query.trim().toLowerCase();
  const shown = q ? items.filter((i) => searchText(i).toLowerCase().includes(q)) : items;
  const visible = items.filter((i) => i.isVisible).length;

  function openForm(item: T | null) {
    setEditing(item);
    setFormOpen(true);
  }

  function run(fn: () => Promise<Result>, after?: () => void) {
    startTransition(async () => {
      const res = await fn();
      if (res.error) toast.error(res.error);
      else toast.success(res.success);
      after?.();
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
            placeholder={`Search ${plural}`}
            className="pl-8"
            aria-label={`Search ${plural}`}
          />
        </div>
        <p className="text-muted-foreground text-sm sm:ml-auto">
          {items.length} {items.length === 1 ? noun : plural} · {visible} visible
        </p>
        <Button className="cursor-pointer" onClick={() => openForm(null)}>
          <IconPlus className="size-4" /> Add {noun}
        </Button>
      </div>

      {shown.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center text-sm">
          {items.length === 0 ? emptyText : `No ${plural} match your search.`}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {shown.map((item) => (
            <div
              key={item.id}
              className={cn(
                "bg-card flex items-start gap-3 rounded-lg border p-4 transition-opacity",
                !item.isVisible && "opacity-60",
              )}
            >
              <div className="min-w-0 flex-1">{renderItem(item)}</div>
              <div className="flex shrink-0 items-center gap-1">
                {!item.isVisible && (
                  <Badge variant="outline" className="text-muted-foreground">
                    Hidden
                  </Badge>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-8 cursor-pointer" aria-label={`Actions for ${title(item)}`}>
                      <IconDots className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="cursor-pointer" onSelect={() => openForm(item)}>
                      <IconPencil /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      disabled={pending}
                      onSelect={() => run(() => setVisible(item.id, !item.isVisible))}
                    >
                      {item.isVisible ? <IconEyeOff /> : <IconEye />}
                      {item.isVisible ? "Hide from About page" : "Show on About page"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" className="cursor-pointer" onSelect={() => setDeleting(item)}>
                      <IconTrash /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
          {formOpen && <div key={editing?.id ?? "new"}>{renderForm(editing, () => setFormOpen(false))}</div>}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting ? title(deleting) : noun}?`}
        description="This can't be undone."
        pending={pending}
        onConfirm={() => deleting && run(() => remove(deleting.id), () => setDeleting(null))}
      />
    </div>
  );
}

/** Submits through a transition so React doesn't reset the fields when validation fails. */
export function submitForm(action: (data: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startFormTransition(() => action(data));
  };
}

/** Closes the dialog after a successful save. */
export function useCloseOnDone(done: number | undefined, onDone: () => void) {
  useEffect(() => {
    if (done) onDone();
  }, [done, onDone]);
}

export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-destructive text-sm">{errors[0]}</p>;
}

export function Field({
  id,
  label,
  optional,
  errors,
  hint,
  className,
  children,
}: {
  id?: string;
  label: string;
  optional?: boolean;
  errors?: string[];
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={id}>
        {label}
        {optional && <span className="text-muted-foreground font-normal">(optional)</span>}
      </Label>
      {children}
      {errors?.length ? <FieldError errors={errors} /> : hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  );
}

/** Start / end month pair with an "ongoing" checkbox that clears and disables the end month. */
export function MonthRange({
  startName,
  endName,
  startLabel,
  endLabel,
  ongoingName,
  ongoingLabel,
  defaultStart,
  defaultEnd,
  defaultOngoing,
  errors,
}: {
  startName: string;
  endName: string;
  startLabel: string;
  endLabel: string;
  ongoingName: string;
  ongoingLabel: string;
  defaultStart?: string;
  defaultEnd?: string | null;
  defaultOngoing: boolean;
  errors?: Record<string, string[] | undefined>;
}) {
  const [ongoing, setOngoing] = useState(defaultOngoing);
  return (
    <div className="grid gap-3">
      <label className="flex items-center gap-2 text-sm">
        <Checkbox name={ongoingName} checked={ongoing} onCheckedChange={(v) => setOngoing(v === true)} />
        {ongoingLabel}
      </label>
      <div className="grid grid-cols-2 gap-4">
        <Field id={`f-${startName}`} label={startLabel} errors={errors?.[startName]}>
          <Input
            id={`f-${startName}`}
            name={startName}
            type="month"
            placeholder="YYYY-MM"
            defaultValue={defaultStart}
            aria-invalid={!!errors?.[startName]}
          />
        </Field>
        <Field id={`f-${endName}`} label={endLabel} errors={errors?.[endName]}>
          {ongoing ? (
            <Input id={`f-${endName}`} disabled value="Present" readOnly />
          ) : (
            <Input
              id={`f-${endName}`}
              name={endName}
              type="month"
            placeholder="YYYY-MM"
              defaultValue={defaultEnd ?? ""}
              aria-invalid={!!errors?.[endName]}
            />
          )}
        </Field>
      </div>
    </div>
  );
}

/** Image picker with preview, posted as `<name>File`, plus a `remove<Name>` checkbox. */
export function ImageField({
  name,
  label,
  currentUrl,
  hint,
  errors,
  wide,
}: {
  name: string;
  label: string;
  currentUrl: string | null;
  hint: string;
  errors?: string[];
  wide?: boolean;
}) {
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const cap = name[0].toUpperCase() + name.slice(1);

  useEffect(() => () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
  }, [filePreview]);

  const preview = filePreview ?? (remove ? null : currentUrl);

  return (
    <div className="grid gap-2">
      <Label>
        {label} <span className="text-muted-foreground font-normal">(optional)</span>
      </Label>
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "bg-muted/50 grid shrink-0 place-items-center overflow-hidden rounded-md border",
            wide ? "aspect-[4/3] w-28" : "size-16",
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={`${label} preview`} className={cn("object-contain", wide ? "size-full" : "size-11")} />
          ) : (
            <span className="text-muted-foreground text-xs">None</span>
          )}
        </div>
        <div className="grid flex-1 gap-2">
          <Input
            name={`${name}File`}
            type="file"
            accept="image/svg+xml,image/png,image/webp,image/jpeg,image/gif,image/avif"
            aria-invalid={!!errors?.length}
            className="cursor-pointer"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFilePreview(f ? URL.createObjectURL(f) : null);
            }}
          />
          {errors?.length ? <FieldError errors={errors} /> : <p className="text-muted-foreground text-xs">{hint}</p>}
          {currentUrl && (
            <label className="flex items-center gap-2 text-sm">
              <Checkbox name={`remove${cap}`} checked={remove} onCheckedChange={(v) => setRemove(v === true)} />
              Remove current {label.toLowerCase()}
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

export function VisibleCheckbox({ defaultChecked }: { defaultChecked: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <Checkbox name="isVisible" defaultChecked={defaultChecked} />
      Show on About page
    </label>
  );
}

export function FormFooter({ pending, isNew, noun, onCancel }: { pending: boolean; isNew: boolean; noun: string; onCancel: () => void }) {
  return (
    <DialogFooter>
      <Button type="button" variant="outline" className="cursor-pointer" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" className="cursor-pointer" disabled={pending}>
        {pending ? <IconLoader2 className="size-4 animate-spin" /> : null}
        {pending ? "Saving..." : isNew ? `Add ${noun}` : "Save changes"}
      </Button>
    </DialogFooter>
  );
}

/** Square logo, or initials when there is none. */
export function EntryLogo({ url, name, className }: { url: string | null; name: string; className?: string }) {
  return (
    <div className={cn("bg-muted/50 grid size-12 shrink-0 place-items-center overflow-hidden rounded-md border", className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="size-9 object-contain" loading="lazy" />
      ) : (
        <span className="text-muted-foreground font-mono text-xs font-semibold">
          {name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0])
            .join("")
            .toUpperCase()}
        </span>
      )}
    </div>
  );
}
