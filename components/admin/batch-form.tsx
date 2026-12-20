"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CircleAlert, LoaderCircle } from "lucide-react";
import {
  createBatchAction,
  updateBatchAction,
  type BatchFormState,
} from "@/app/admin/(app)/actions";
import { UploadZone } from "@/components/admin/upload-zone";
import { validatePdfFile } from "@/lib/pdf";
import type { BatchFields } from "@/lib/types";

type BatchFormProps =
  | { mode: "create"; today: string }
  | {
      mode: "edit";
      batchId: string;
      slug: string;
      initialValues: BatchFields;
      hasExistingReport: boolean;
    };

function describedBy(id: string, hint: boolean, error?: string) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-meta font-semibold text-ink">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-meta text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-meta font-medium text-danger">
          <CircleAlert size={14} strokeWidth={2} className="mt-0.5 flex-none" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function BatchForm(props: BatchFormProps) {
  const isEdit = props.mode === "edit";
  const [state, setState] = useState<BatchFormState>({ status: "idle" });
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const errors = state.fieldErrors ?? {};
  const initial: Partial<BatchFields> = isEdit
    ? props.initialValues
    : { packingDate: props.today };

  async function selectFile(next: File | null) {
    setFileError(null);
    if (!next) {
      setFile(null);
      return;
    }
    const header = new Uint8Array(await next.slice(0, 5).arrayBuffer());
    const problem = validatePdfFile({ name: next.name, type: next.type, size: next.size, header });
    if (problem) {
      setFile(null);
      setFileError(problem);
      return;
    }
    setFile(next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    if (file) formData.set("labReport", file);
    else formData.delete("labReport");

    setState({ status: "idle" });
    startTransition(async () => {
      const result = isEdit
        ? await updateBatchAction(props.batchId, formData)
        : await createBatchAction(formData);
      if (result && result.status === "error") setState(result);
    });
  }

  function clearBatchIdError() {
    setState((prev) => {
      if (prev.status !== "error" || !prev.fieldErrors?.batchId) return prev;
      const { batchId: _cleared, ...rest } = prev.fieldErrors;
      return Object.keys(rest).length > 0
        ? { status: "error", fieldErrors: rest, formError: prev.formError }
        : { status: "idle" };
    });
  }

  const hasFieldErrors = Object.keys(errors).length > 0;
  const uploadError = fileError ?? (file ? undefined : errors.labReport);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {state.status === "error" && (state.formError || hasFieldErrors) ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-control border border-danger/25 bg-danger-soft px-3.5 py-3 text-meta text-danger"
        >
          <CircleAlert size={16} strokeWidth={2} className="mt-px flex-none" aria-hidden="true" />
          <p>{state.formError ?? "Check the highlighted fields and try again."}</p>
        </div>
      ) : null}

      <div className="space-y-5">
        <Field id="batchId" label="Batch ID" error={errors.batchId} hint="Unique code printed on the pack.">
          <input
            id="batchId"
            name="batchId"
            type="text"
            defaultValue={initial.batchId ?? ""}
            maxLength={60}
            autoComplete="off"
            spellCheck={false}
            placeholder="FMF-2026-014"
            aria-invalid={errors.batchId ? true : undefined}
            aria-describedby={describedBy("batchId", true, errors.batchId)}
            className="input"
            disabled={pending}
            onChange={clearBatchIdError}
          />
        </Field>

        <Field
          id="skuName"
          label="SKU name"
          error={errors.skuName}
          hint="The customer sees this first on the verification page."
        >
          <input
            id="skuName"
            name="skuName"
            type="text"
            defaultValue={initial.skuName ?? ""}
            maxLength={120}
            autoComplete="off"
            placeholder="Foxtail Millet Flour"
            aria-invalid={errors.skuName ? true : undefined}
            aria-describedby={describedBy("skuName", true, errors.skuName)}
            className="input"
            disabled={pending}
          />
        </Field>

        <Field
          id="fpoOrigin"
          label="FPO farm origin"
          error={errors.fpoOrigin}
          hint="Shown prominently on the customer page."
        >
          <input
            id="fpoOrigin"
            name="fpoOrigin"
            type="text"
            defaultValue={initial.fpoOrigin ?? ""}
            maxLength={160}
            autoComplete="off"
            placeholder="FPO name, village, state"
            aria-invalid={errors.fpoOrigin ? true : undefined}
            aria-describedby={describedBy("fpoOrigin", true, errors.fpoOrigin)}
            className="input"
            disabled={pending}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="packingDate" label="Packing date" error={errors.packingDate}>
            <input
              id="packingDate"
              name="packingDate"
              type="date"
              defaultValue={initial.packingDate ?? ""}
              aria-invalid={errors.packingDate ? true : undefined}
              aria-describedby={describedBy("packingDate", false, errors.packingDate)}
              className="input tnum"
              disabled={pending}
            />
          </Field>
          <Field
            id="expiryDate"
            label="Expiry date"
            error={errors.expiryDate}
            hint="Best before date. Must be after packing."
          >
            <input
              id="expiryDate"
              name="expiryDate"
              type="date"
              defaultValue={initial.expiryDate ?? ""}
              aria-invalid={errors.expiryDate ? true : undefined}
              aria-describedby={describedBy("expiryDate", true, errors.expiryDate)}
              className="input tnum"
              disabled={pending}
            />
          </Field>
        </div>
      </div>

      <div className="border-t border-line pt-6">
        <h2 className="text-ui font-semibold text-ink">Lab report</h2>
        <p className="mt-1 text-meta text-muted">
          {isEdit
            ? "Upload a new PDF to replace the current one. Leave this empty to keep it as is."
            : "Attach the batch’s test report. Customers can view it from the verification page."}
        </p>

        {isEdit && props.hasExistingReport && !file ? (
          <p className="mt-3 text-meta text-muted">
            A report is already attached.{" "}
            <a
              href={`/api/report/${props.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link font-semibold"
            >
              View current report
            </a>
          </p>
        ) : null}

        <div className="mt-4">
          <UploadZone
            id="labReport"
            file={file}
            onSelect={selectFile}
            error={uploadError}
            replacing={isEdit && props.hasExistingReport}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? (
            <LoaderCircle size={16} strokeWidth={2} className="motion-safe:animate-spin" aria-hidden="true" />
          ) : null}
          {pending
            ? isEdit
              ? "Saving changes…"
              : "Creating batch…"
            : isEdit
              ? "Save changes"
              : "Create batch"}
        </button>
        <Link
          href={isEdit ? `/admin/batches/${props.batchId}` : "/admin"}
          className="btn btn-ghost text-muted-on-bg"
          aria-disabled={pending ? true : undefined}
          onClick={(event) => {
            if (pending) event.preventDefault();
          }}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
