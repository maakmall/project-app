"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconCheck, IconLoader2, IconPhoto, IconPlus, IconX } from "@tabler/icons-react";

import type { Application } from "@/lib/applications/queries";
import type { Skill } from "@/lib/skills/queries";
import { saveApplication, type ApplicationFormState } from "@/lib/applications/actions";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const MAX_MB = 4;

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-destructive text-sm">{errors[0]}</p> : null;
}

export function ApplicationForm({
  application,
  skills,
  defaultOrder,
}: {
  application: Application | null;
  skills: Skill[];
  defaultOrder: number;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ApplicationFormState, FormData>(saveApplication, undefined);
  useActionToast(state);

  const [selected, setSelected] = useState<string[]>(application?.skills.map((s) => s.id) ?? []);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [openSource, setOpenSource] = useState(application?.isOpenSource ?? false);

  useEffect(() => {
    if (state?.done) {
      router.push("/dashboard/applications");
      router.refresh();
    }
  }, [state?.done, router]);

  useEffect(() => () => {
    if (filePreview) URL.revokeObjectURL(filePreview);
  }, [filePreview]);

  const err = state?.fieldErrors;
  const preview = filePreview ?? (removeImage ? null : application?.imageUrl ?? null);
  const byId = new Map(skills.map((s) => [s.id, s]));
  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (fileError) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {application && <input type="hidden" name="id" value={application.id} />}
      {selected.map((id) => (
        <input key={id} type="hidden" name="skillIds" value={id} />
      ))}

      <div className="grid content-start gap-6 lg:col-span-7 xl:col-span-8">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
            <CardDescription>What visitors read on the Projects page.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={application?.name} placeholder="e.g. SkyTrans" aria-invalid={!!err?.name} />
              <FieldError errors={err?.name} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={6}
                defaultValue={application?.description}
                placeholder="What it does and who it's for."
                aria-invalid={!!err?.description}
                className="min-h-32"
              />
              <FieldError errors={err?.description} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="designedBy">Design by</Label>
              <Input id="designedBy" name="designedBy" defaultValue={application?.designedBy ?? ""} placeholder="e.g. Me" aria-invalid={!!err?.designedBy} />
              <FieldError errors={err?.designedBy} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Links</CardTitle>
            <CardDescription>Shown as buttons under the project.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="grid content-start gap-2">
              <Label htmlFor="previewUrl">Live preview URL</Label>
              <Input id="previewUrl" name="previewUrl" type="url" defaultValue={application?.previewUrl ?? ""} placeholder="https://" aria-invalid={!!err?.previewUrl} />
              <FieldError errors={err?.previewUrl} />
            </div>
            <div className="grid content-start gap-2">
              <Label htmlFor="repository">Repository URL</Label>
              <Input id="repository" name="repository" type="url" defaultValue={application?.repository ?? ""} placeholder="https://github.com/..." aria-invalid={!!err?.repository} />
              {err?.repository ? (
                <FieldError errors={err.repository} />
              ) : (
                <p className="text-muted-foreground text-sm">
                  {openSource ? "Shown as a Source Code button." : "Kept private until you mark it open source."}
                </p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <Checkbox name="isOpenSource" checked={openSource} onCheckedChange={(v) => setOpenSource(v === true)} />
              Open source (show the repository link)
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
            <CardDescription>Pick the tools used, in the order they should appear.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex min-h-9 flex-wrap gap-2 rounded-md border border-dashed p-2">
              {selected.length === 0 ? (
                <span className="text-muted-foreground px-1 py-0.5 text-sm">No skills selected.</span>
              ) : (
                selected.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggle(id)}
                    className="bg-primary text-primary-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1 pr-2 pl-3 font-mono text-xs"
                    aria-label={`Remove ${byId.get(id)?.name}`}
                  >
                    <span className="opacity-60">{i + 1}</span>
                    {byId.get(id)?.name ?? "Unknown"}
                    <IconX className="size-3.5" />
                  </button>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => {
                const on = selected.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggle(s.id)}
                    aria-pressed={on}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-colors",
                      on ? "border-primary bg-primary/5" : "hover:bg-accent",
                    )}
                  >
                    {on ? <IconCheck className="size-3.5" /> : <IconPlus className="text-muted-foreground size-3.5" />}
                    {s.name}
                  </button>
                );
              })}
              {skills.length === 0 && (
                <p className="text-muted-foreground text-sm">
                  No skills yet.{" "}
                  <Link href="/dashboard/skills" className="underline underline-offset-2">
                    Add skills first
                  </Link>
                  .
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid content-start gap-6 lg:col-span-5 xl:col-span-4">
        <Card>
          <CardHeader>
            <CardTitle>Image</CardTitle>
            <CardDescription>A 16:9 screenshot works best. Stored in Neon storage.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="bg-muted relative aspect-video overflow-hidden rounded-lg border">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Image preview" className="absolute inset-0 size-full object-cover object-top" />
              ) : (
                <span className="text-muted-foreground absolute inset-0 grid place-items-center gap-1 text-sm">
                  <IconPhoto className="size-8" />
                </span>
              )}
            </div>
            <Input
              name="imageFile"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="cursor-pointer"
              aria-invalid={!!(fileError || err?.imageFile)}
              onChange={(e) => {
                const f = e.target.files?.[0];
                setFileError(f && f.size > MAX_MB * 1024 * 1024 ? `The image is too large (max ${MAX_MB} MB).` : null);
                setFilePreview(f ? URL.createObjectURL(f) : null);
              }}
            />
            {fileError ? (
              <p className="text-destructive text-sm">{fileError}</p>
            ) : err?.imageFile ? (
              <FieldError errors={err.imageFile} />
            ) : (
              <p className="text-muted-foreground text-sm">PNG, JPG, WebP, GIF or AVIF, up to {MAX_MB} MB.</p>
            )}
            {application?.imageUrl && (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox name="removeImage" checked={removeImage} onCheckedChange={(v) => setRemoveImage(v === true)} />
                Remove current image
              </label>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publishing</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox name="isVisible" defaultChecked={application?.isVisible ?? true} />
              Show on Projects page
            </label>
            <div className="grid gap-2">
              <Label htmlFor="sortOrder">Order</Label>
              <Input
                id="sortOrder"
                name="sortOrder"
                type="number"
                step={1}
                defaultValue={application?.sortOrder ?? defaultOrder}
                aria-invalid={!!err?.sortOrder}
              />
              {err?.sortOrder ? (
                <FieldError errors={err.sortOrder} />
              ) : (
                <p className="text-muted-foreground text-sm">Lower numbers come first.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-2 lg:justify-end">
          <Button type="button" variant="outline" className="flex-1 cursor-pointer lg:flex-none" asChild>
            <Link href="/dashboard/applications">Cancel</Link>
          </Button>
          <Button type="submit" className="flex-1 cursor-pointer lg:flex-none" disabled={pending || !!fileError}>
            {pending ? <IconLoader2 className="size-4 animate-spin" /> : null}
            {pending ? "Saving..." : application ? "Save changes" : "Create application"}
          </Button>
        </div>
      </div>
    </form>
  );
}
