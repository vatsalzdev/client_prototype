"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createBatch, softDeleteBatch, updateBatch } from "@/lib/batches";
import { validatePdfFile } from "@/lib/pdf";
import { isUuid, parseBatchFields, type FieldErrors } from "@/lib/validation";

export type BatchFormState = {
  status: "idle" | "error";
  formError?: string;
  fieldErrors?: FieldErrors;
};

const INVALID_BATCH = "This batch link is invalid. Go back to the batch list and try again.";

type PdfRead = { bytes?: Uint8Array; error?: string; present: boolean };

/** Reads and validates the optional lab report from the submitted form. */
async function readPdf(formData: FormData): Promise<PdfRead> {
  const entry = formData.get("labReport");
  if (!(entry instanceof File)) return { present: false };
  if (entry.size === 0 && entry.name === "") return { present: false };

  const bytes = new Uint8Array(await entry.arrayBuffer());
  const problem = validatePdfFile({
    name: entry.name,
    type: entry.type,
    size: entry.size,
    header: bytes.subarray(0, 5),
  });
  if (problem) return { present: true, error: problem };
  return { present: true, bytes };
}

export async function createBatchAction(formData: FormData): Promise<BatchFormState> {
  await requireAdmin();

  const parsed = parseBatchFields(formData);
  if (!parsed.ok) return { status: "error", fieldErrors: parsed.fieldErrors };

  const pdf = await readPdf(formData);
  if (pdf.error) return { status: "error", fieldErrors: { labReport: pdf.error } };

  const result = await createBatch(parsed.data, pdf.bytes);
  if (!result.ok) {
    if (result.field === "batchId") return { status: "error", fieldErrors: { batchId: result.message } };
    if (result.field === "labReport") return { status: "error", fieldErrors: { labReport: result.message } };
    return { status: "error", formError: result.message };
  }

  redirect(`/admin/batches/${result.batch.id}?created=1`);
}

export async function updateBatchAction(id: string, formData: FormData): Promise<BatchFormState> {
  await requireAdmin();
  if (!isUuid(id)) return { status: "error", formError: INVALID_BATCH };

  const parsed = parseBatchFields(formData);
  if (!parsed.ok) return { status: "error", fieldErrors: parsed.fieldErrors };

  const pdf = await readPdf(formData);
  if (pdf.error) return { status: "error", fieldErrors: { labReport: pdf.error } };

  const result = await updateBatch(id, parsed.data, pdf.bytes);
  if (!result.ok) {
    if (result.field === "batchId") return { status: "error", fieldErrors: { batchId: result.message } };
    if (result.field === "labReport") return { status: "error", fieldErrors: { labReport: result.message } };
    return { status: "error", formError: result.message };
  }

  redirect(`/admin/batches/${result.batch.id}?updated=1`);
}

export type DeleteResult = { ok: true } | { ok: false; error: string };

/** Soft delete. On success this redirects to the list with a toast flag. */
export async function deleteBatchAction(id: string): Promise<DeleteResult> {
  await requireAdmin();
  if (!isUuid(id)) return { ok: false, error: INVALID_BATCH };

  const result = await softDeleteBatch(id);
  if (!result.ok) return { ok: false, error: result.message };

  redirect("/admin?deleted=1");
}
