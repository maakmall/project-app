"use client";

import { useActionState } from "react";

import type { Education } from "@/lib/educations/queries";
import { deleteEducation, saveEducation, setEducationVisible } from "@/lib/educations/actions";
import type { BiodataFormState } from "@/lib/biodata/form";
import { formatPeriod } from "@/lib/biodata/format";
import { useActionToast } from "@/hooks/use-action-toast";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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

export function EducationManager({ educations }: { educations: Education[] }) {
  return (
    <BiodataManager
      items={educations}
      noun="education"
      plural="educations"
      emptyText="No educations yet. Add your school or university."
      title={(e) => e.institution}
      searchText={(e) => `${e.institution} ${e.degree ?? ""} ${e.fieldOfStudy ?? ""}`}
      setVisible={setEducationVisible}
      remove={deleteEducation}
      renderItem={(e) => (
        <div className="flex gap-3">
          <EntryLogo url={e.logoUrl} name={e.institution} />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-medium leading-tight">{e.institution}</p>
            {(e.degree || e.fieldOfStudy) && (
              <p className="text-sm">{[e.degree, e.fieldOfStudy].filter(Boolean).join(", ")}</p>
            )}
            <p className="text-muted-foreground text-xs">
              {formatPeriod(e.start, e.end)}
              {e.grade && ` · ${e.grade}`}
            </p>
            {e.description && <p className="text-muted-foreground line-clamp-2 pt-1 text-sm whitespace-pre-line">{e.description}</p>}
          </div>
        </div>
      )}
      renderForm={(item, onDone) => <EducationForm education={item} onDone={onDone} />}
    />
  );
}

function EducationForm({ education: e, onDone }: { education: Education | null; onDone: () => void }) {
  const [state, action, pending] = useActionState<BiodataFormState, FormData>(saveEducation, undefined);
  useActionToast(state);
  useCloseOnDone(state?.done, onDone);
  const err = state?.fieldErrors;

  return (
    <form noValidate className="grid gap-4" onSubmit={submitForm(action)}>
      <DialogHeader>
        <DialogTitle>{e ? "Edit education" : "Add education"}</DialogTitle>
        <DialogDescription>Visible educations appear on the public About page.</DialogDescription>
      </DialogHeader>

      {e && <input type="hidden" name="id" value={e.id} />}

      <Field id="f-institution" label="School / university" errors={err?.institution}>
        <Input
          id="f-institution"
          name="institution"
          defaultValue={e?.institution}
          placeholder="e.g. Universitas Example"
          aria-invalid={!!err?.institution}
          autoFocus
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="f-degree" label="Degree" optional errors={err?.degree}>
          <Input id="f-degree" name="degree" defaultValue={e?.degree ?? ""} placeholder="e.g. Bachelor's degree" />
        </Field>
        <Field id="f-field" label="Field of study" optional errors={err?.fieldOfStudy}>
          <Input id="f-field" name="fieldOfStudy" defaultValue={e?.fieldOfStudy ?? ""} placeholder="e.g. Informatics" />
        </Field>
      </div>

      <MonthRange
        startName="start"
        endName="end"
        startLabel="Start"
        endLabel="End (or expected)"
        ongoingName="current"
        ongoingLabel="I currently study here"
        defaultStart={e?.start}
        defaultEnd={e?.end}
        defaultOngoing={e ? e.end === null : false}
        errors={err}
      />

      <Field id="f-grade" label="Grade" optional errors={err?.grade}>
        <Input id="f-grade" name="grade" defaultValue={e?.grade ?? ""} placeholder="e.g. GPA 3.80 / 4.00" className="sm:max-w-60" />
      </Field>

      <Field id="f-desc" label="Description" optional errors={err?.description} hint="Activities, thesis, achievements. Line breaks are kept.">
        <Textarea id="f-desc" name="description" rows={3} defaultValue={e?.description} className="max-h-60" />
      </Field>

      <ImageField name="logo" label="Logo" currentUrl={e?.logoUrl ?? null} hint="School logo, SVG/PNG/WebP up to 1 MB." errors={err?.logoFile} />

      <VisibleCheckbox defaultChecked={e?.isVisible ?? true} />

      <FormFooter pending={pending} isNew={!e} noun="education" onCancel={onDone} />
    </form>
  );
}
