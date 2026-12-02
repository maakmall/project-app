"use client";

import { useActionState, useState } from "react";
import { IconCertificate, IconExternalLink } from "@tabler/icons-react";

import type { Certification } from "@/lib/certifications/queries";
import { deleteCertification, saveCertification, setCertificationVisible } from "@/lib/certifications/actions";
import type { BiodataFormState } from "@/lib/biodata/form";
import { formatMonth } from "@/lib/biodata/format";
import { useActionToast } from "@/hooks/use-action-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  BiodataManager,
  Field,
  FormFooter,
  ImageField,
  VisibleCheckbox,
  submitForm,
  useCloseOnDone,
} from "./biodata-manager";

export function CertificationManager({ certifications }: { certifications: Certification[] }) {
  const thisMonth = new Date().toISOString().slice(0, 7);
  return (
    <BiodataManager
      items={certifications}
      noun="certification"
      plural="certifications"
      emptyText="No certifications yet. Add your first certificate."
      title={(c) => c.name}
      searchText={(c) => `${c.name} ${c.issuer} ${c.credentialId ?? ""}`}
      setVisible={setCertificationVisible}
      remove={deleteCertification}
      renderItem={(c) => (
        <div className="flex gap-3">
          <div className="bg-muted/50 grid aspect-[4/3] w-20 shrink-0 place-items-center overflow-hidden rounded-md border">
            {c.imageUrl ? (
              <a href={c.imageUrl} target="_blank" rel="noopener noreferrer" className="size-full" title="Open certificate image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
              </a>
            ) : (
              <IconCertificate className="text-muted-foreground size-6" stroke={1.5} />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-medium leading-tight">{c.name}</p>
            <p className="text-sm">{c.issuer}</p>
            <p className="text-muted-foreground text-xs">
              Issued {formatMonth(c.issued)}
              {c.expires ? ` · ${c.expires < thisMonth ? "Expired" : "Expires"} ${formatMonth(c.expires)}` : " · No expiry"}
            </p>
            {c.credentialId && <p className="text-muted-foreground font-mono text-xs">ID {c.credentialId}</p>}
            {c.credentialUrl && (
              <a
                href={c.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs underline-offset-2 hover:underline"
              >
                Show credential <IconExternalLink className="size-3" />
              </a>
            )}
          </div>
        </div>
      )}
      renderForm={(item, onDone) => <CertificationForm certification={item} onDone={onDone} />}
    />
  );
}

function CertificationForm({ certification: c, onDone }: { certification: Certification | null; onDone: () => void }) {
  const [state, action, pending] = useActionState<BiodataFormState, FormData>(saveCertification, undefined);
  useActionToast(state);
  useCloseOnDone(state?.done, onDone);
  const [noExpiry, setNoExpiry] = useState(c ? c.expires === null : true);
  const err = state?.fieldErrors;

  return (
    <form noValidate className="grid gap-4" onSubmit={submitForm(action)}>
      <DialogHeader>
        <DialogTitle>{c ? "Edit certification" : "Add certification"}</DialogTitle>
        <DialogDescription>Visible certifications appear on the public About page.</DialogDescription>
      </DialogHeader>

      {c && <input type="hidden" name="id" value={c.id} />}

      <Field id="f-name" label="Name" errors={err?.name}>
        <Input id="f-name" name="name" defaultValue={c?.name} placeholder="e.g. AWS Certified Cloud Practitioner" aria-invalid={!!err?.name} autoFocus />
      </Field>

      <Field id="f-issuer" label="Issuing organization" errors={err?.issuer}>
        <Input id="f-issuer" name="issuer" defaultValue={c?.issuer} placeholder="e.g. Dicoding, Coursera, AWS" aria-invalid={!!err?.issuer} />
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <Checkbox name="noExpiry" checked={noExpiry} onCheckedChange={(v) => setNoExpiry(v === true)} />
        This credential does not expire
      </label>
      <div className="grid grid-cols-2 gap-4">
        <Field id="f-issued" label="Issue date" errors={err?.issued}>
          <Input id="f-issued" name="issued" type="month"
            placeholder="YYYY-MM" defaultValue={c?.issued} aria-invalid={!!err?.issued} />
        </Field>
        <Field id="f-expires" label="Expiration date" errors={err?.expires}>
          {noExpiry ? (
            <Input id="f-expires" disabled value="No expiry" readOnly />
          ) : (
            <Input id="f-expires" name="expires" type="month"
            placeholder="YYYY-MM" defaultValue={c?.expires ?? ""} aria-invalid={!!err?.expires} />
          )}
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="f-cid" label="Credential ID" optional errors={err?.credentialId}>
          <Input id="f-cid" name="credentialId" defaultValue={c?.credentialId ?? ""} className="font-mono" />
        </Field>
        <Field id="f-curl" label="Credential URL" optional errors={err?.credentialUrl}>
          <Input id="f-curl" name="credentialUrl" type="url" defaultValue={c?.credentialUrl ?? ""} placeholder="https://" aria-invalid={!!err?.credentialUrl} />
        </Field>
      </div>

      <ImageField
        name="image"
        label="Certificate image"
        currentUrl={c?.imageUrl ?? null}
        hint="A picture of the certificate, PNG/JPG/WebP up to 4 MB."
        errors={err?.imageFile}
        wide
      />

      <VisibleCheckbox defaultChecked={c?.isVisible ?? true} />

      <FormFooter pending={pending} isNew={!c} noun="certification" onCancel={onDone} />
    </form>
  );
}
