import "server-only";
import { cache } from "react";
import { generateSlug, isSlug } from "./slug";
import * as store from "./store";
import { toPublicBatch, type Batch, type BatchFields, type PublicBatch } from "./types";
import { isUuid } from "./validation";

export const DUPLICATE_BATCH_ID_MESSAGE = "This Batch ID is already in use. Use a different one.";
const GENERIC_SAVE_ERROR = "We couldn’t save this batch. Try again in a moment.";
const MAX_SLUG_ATTEMPTS = 5;

export type SaveFailure = { ok: false; field?: "batchId" | "labReport"; message: string };
export type SaveResult = { ok: true; batch: Batch } | SaveFailure;

function toRow(fields: BatchFields) {
  return {
    batch_id: fields.batchId,
    sku_name: fields.skuName,
    fpo_origin: fields.fpoOrigin,
    packing_date: fields.packingDate,
    expiry_date: fields.expiryDate,
  };
}

function isDuplicateBatchId(error: store.StoreError): boolean {
  return error.code === "23505" && /batch_id|batches_batch_id_unique/i.test(error.message);
}

function isSlugCollision(error: store.StoreError): boolean {
  return error.code === "23505" && /slug|batches_slug_unique/i.test(error.message);
}

export const listActiveBatches = cache(async (): Promise<Batch[]> => {
  const { data, error } = await store.storeListActiveBatches();
  if (error) throw new Error(`Could not load batches: ${error.message}`);
  return data;
});

export const getActiveBatchBySlug = cache(async (slug: string): Promise<Batch | null> => {
  if (!isSlug(slug)) return null;
  const { data, error } = await store.storeFindActiveBatchBySlug(slug);
  if (error) throw new Error(`Could not look up batch: ${error.message}`);
  return data;
});

/** Public-safe projection: no storage path, no internal ids. */
export const getPublicBatchBySlug = cache(async (slug: string): Promise<PublicBatch | null> => {
  const batch = await getActiveBatchBySlug(slug);
  return batch ? toPublicBatch(batch) : null;
});

export const getActiveBatchById = cache(async (id: string): Promise<Batch | null> => {
  if (!isUuid(id)) return null;
  const { data, error } = await store.storeFindActiveBatchById(id);
  if (error) throw new Error(`Could not look up batch: ${error.message}`);
  return data;
});

/**
 * Creates a batch. The PDF (if any) is uploaded under `{slug}/{timestamp}.pdf`
 * before the row is inserted, and removed again if the insert fails, so a row
 * never points at a missing file.
 */
export async function createBatch(fields: BatchFields, pdfBytes?: Uint8Array): Promise<SaveResult> {
  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
    const slug = generateSlug();

    const existingSlug = await store.storeSlugExists(slug);
    if (existingSlug.error) {
      console.error("Slug check failed:", existingSlug.error.message);
      return { ok: false, message: GENERIC_SAVE_ERROR };
    }
    if (existingSlug.data) continue;

    let uploadedPath: string | null = null;
    if (pdfBytes) {
      const path = `${slug}/${Date.now()}.pdf`;
      const upload = await store.storeUploadLabReport(path, pdfBytes);
      if (upload.error) {
        console.error("Lab report upload failed:", upload.error.message);
        return {
          ok: false,
          field: "labReport",
          message: "The lab report couldn’t be uploaded. Check the file and try again.",
        };
      }
      uploadedPath = path;
    }

    const { data, error } = await store.storeInsertBatch({
      slug,
      ...toRow(fields),
      lab_report_path: uploadedPath,
    });

    if (!error) return { ok: true, batch: data };

    if (uploadedPath) await store.storeRemoveLabReport(uploadedPath);

    if (isDuplicateBatchId(error)) {
      return { ok: false, field: "batchId", message: DUPLICATE_BATCH_ID_MESSAGE };
    }
    if (isSlugCollision(error)) continue;

    console.error("Batch insert failed:", error.message);
    return { ok: false, message: GENERIC_SAVE_ERROR };
  }

  return { ok: false, message: "We couldn’t generate a unique link for this batch. Try again." };
}

/**
 * Updates fields and optionally replaces the lab report. The slug is read from
 * the stored row and is never part of the update patch.
 */
export async function updateBatch(
  id: string,
  fields: BatchFields,
  newPdfBytes?: Uint8Array,
): Promise<SaveResult> {
  const existing = await store.storeFindActiveBatchById(id);
  if (existing.error) {
    console.error("Batch lookup failed:", existing.error.message);
    return { ok: false, message: GENERIC_SAVE_ERROR };
  }
  if (!existing.data) return { ok: false, message: "This batch no longer exists." };
  const current = existing.data;

  let newPath: string | null = null;
  if (newPdfBytes) {
    const path = `${current.slug}/${Date.now()}.pdf`;
    const upload = await store.storeUploadLabReport(path, newPdfBytes);
    if (upload.error) {
      console.error("Lab report upload failed:", upload.error.message);
      return {
        ok: false,
        field: "labReport",
        message: "The lab report couldn’t be uploaded. Check the file and try again.",
      };
    }
    newPath = path;
  }

  const patch = newPath ? { ...toRow(fields), lab_report_path: newPath } : toRow(fields);
  const { data, error } = await store.storeUpdateBatch(id, patch);

  if (error || !data) {
    if (newPath) await store.storeRemoveLabReport(newPath);
    if (error && isDuplicateBatchId(error)) {
      return { ok: false, field: "batchId", message: DUPLICATE_BATCH_ID_MESSAGE };
    }
    if (!error && !data) return { ok: false, message: "This batch no longer exists." };
    console.error("Batch update failed:", error?.message);
    return { ok: false, message: GENERIC_SAVE_ERROR };
  }

  if (newPath && current.lab_report_path && current.lab_report_path !== newPath) {
    await store.storeRemoveLabReport(current.lab_report_path);
  }
  return { ok: true, batch: data };
}

/** Soft delete: sets deleted_at so the public page and QR stop resolving. Files are kept. */
export async function softDeleteBatch(id: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const { error } = await store.storeSoftDeleteBatch(id);
  if (error) {
    console.error("Batch delete failed:", error.message);
    return { ok: false, message: "We couldn’t delete this batch. Try again in a moment." };
  }
  return { ok: true };
}
