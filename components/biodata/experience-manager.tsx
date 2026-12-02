"use client";

import { useActionState } from "react";
import { IconExternalLink, IconMapPin } from "@tabler/icons-react";

import type { Experience } from "@/lib/experiences/queries";
import { deleteExperience, saveExperience, setExperienceVisible } from "@/lib/experiences/actions";
import type { BiodataFormState } from "@/lib/biodata/form";
import { EMPLOYMENT_TYPES, employmentLabel, formatDuration, formatPeriod } from "@/lib/biodata/format";
import { useActionToast } from "@/hooks/use-action-toast";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  BiodataManager,
  EntryLogo,
  Field,
  FormFooter,
  ImageField,
  MonthRange,
  VisibleCheckbox,
  submitForm,
  useCloseOnDone,
} from "./biodata-manager";

export function ExperienceManager({ experiences }: { experiences: Experience[] }) {
  return (
    <BiodataManager
      items={experiences}
      noun="experience"
      plural="experiences"
      emptyText="No experiences yet. Add your first job, internship or freelance work."
      title={(e) => `${e.role} at ${e.company}`}
      searchText={(e) => `${e.role} ${e.company} ${e.location ?? ""}`}
      setVisible={setExperienceVisible}
      remove={deleteExperience}
      renderItem={(e) => (
        <div className="flex gap-3">
          <EntryLogo url={e.logoUrl} name={e.company} />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-medium leading-tight">{e.role}</p>
            <p className="text-sm">
              {e.companyUrl ? (
                <a href={e.companyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  {e.company} <IconExternalLink className="size-3" />
                </a>
              ) : (
                e.company
              )}
              <span className="text-muted-foreground"> · {employmentLabel(e.employmentType)}</span>
            </p>
            <p className="text-muted-foreground text-xs">
              {formatPeriod(e.start, e.end)} · {formatDuration(e.start, e.end)}
            </p>
            {e.location && (
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <IconMapPin className="size-3" /> {e.location}
              </p>
            )}
            {e.description && <p className="text-muted-foreground line-clamp-2 pt-1 text-sm whitespace-pre-line">{e.description}</p>}
          </div>
        </div>
      )}
      renderForm={(item, onDone) => <ExperienceForm experience={item} onDone={onDone} />}
    />
  );
}

function ExperienceForm({ experience: e, onDone }: { experience: Experience | null; onDone: () => void }) {
  const [state, action, pending] = useActionState<BiodataFormState, FormData>(saveExperience, undefined);
  useActionToast(state);
  useCloseOnDone(state?.done, onDone);
  const err = state?.fieldErrors;

  return (
    <form noValidate className="grid gap-4" onSubmit={submitForm(action)}>
      <DialogHeader>
        <DialogTitle>{e ? "Edit experience" : "Add experience"}</DialogTitle>
        <DialogDescription>Visible experiences appear on the public About page.</DialogDescription>
      </DialogHeader>

      {e && <input type="hidden" name="id" value={e.id} />}

      <Field id="f-role" label="Role" errors={err?.role}>
        <Input id="f-role" name="role" defaultValue={e?.role} placeholder="e.g. Back End Developer" aria-invalid={!!err?.role} autoFocus />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="f-company" label="Company" errors={err?.company}>
          <Input id="f-company" name="company" defaultValue={e?.company} placeholder="e.g. PT Example" aria-invalid={!!err?.company} />
        </Field>
        <Field id="f-type" label="Employment type" errors={err?.employmentType}>
          <Select name="employmentType" defaultValue={e?.employmentType ?? "full_time"}>
            <SelectTrigger id="f-type" className="w-full cursor-pointer">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EMPLOYMENT_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value} className="cursor-pointer">
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="f-location" label="Location" optional errors={err?.location}>
          <Input id="f-location" name="location" defaultValue={e?.location ?? ""} placeholder="e.g. Jakarta · Remote" />
        </Field>
        <Field id="f-url" label="Company website" optional errors={err?.companyUrl}>
          <Input id="f-url" name="companyUrl" type="url" defaultValue={e?.companyUrl ?? ""} placeholder="https://" aria-invalid={!!err?.companyUrl} />
        </Field>
      </div>

      <MonthRange
        startName="start"
        endName="end"
        startLabel="Start"
        endLabel="End"
        ongoingName="current"
        ongoingLabel="I currently work here"
        defaultStart={e?.start}
        defaultEnd={e?.end}
        defaultOngoing={e ? e.end === null : false}
        errors={err}
      />

      <Field id="f-desc" label="Description" optional errors={err?.description} hint="What you did and achieved. Line breaks are kept.">
        <Textarea id="f-desc" name="description" rows={4} defaultValue={e?.description} className="max-h-60" />
      </Field>

      <ImageField name="logo" label="Logo" currentUrl={e?.logoUrl ?? null} hint="Company logo, SVG/PNG/WebP up to 1 MB." errors={err?.logoFile} />

      <VisibleCheckbox defaultChecked={e?.isVisible ?? true} />

      <FormFooter pending={pending} isNew={!e} noun="experience" onCancel={onDone} />
    </form>
  );
}
