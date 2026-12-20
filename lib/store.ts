import "server-only";
import { getSupabaseAdmin } from "./supabase";
import type { Batch } from "./types";

/**
 * The only module that talks to Supabase. Every function returns `{ data, error }`
 * instead of throwing so callers can turn failures into calm, specific messages.
 */

export const LAB_REPORTS_BUCKET = "lab-reports";
export const LAB_REPORT_URL_TTL_SECONDS = 60 * 60; // 60 minutes

const BATCH_COLUMNS =
  "id, slug, batch_id, sku_name, fpo_origin, packing_date, expiry_date, lab_report_path, deleted_at, created_at";

export type StoreError = { code: string | null; message: string };
export type StoreResult<T> = { data: T; error: null } | { data: null; error: StoreError };

function fail(error: { code?: string | null; message: string }): { data: null; error: StoreError } {
  return { data: null, error: { code: error.code ?? null, message: error.message } };
}

export type BatchRowInsert = {
  slug: string;
  batch_id: string;
  sku_name: string;
  fpo_origin: string;
  packing_date: string;
  expiry_date: string;
  lab_report_path: string | null;
};

export type BatchRowPatch = {
  batch_id: string;
  sku_name: string;
  fpo_origin: string;
  packing_date: string;
  expiry_date: string;
  lab_report_path?: string | null;
};

export async function storeListActiveBatches(): Promise<StoreResult<Batch[]>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .select(BATCH_COLUMNS)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) return fail(error);
  return { data: (data ?? []) as Batch[], error: null };
}

export async function storeFindActiveBatchBySlug(slug: string): Promise<StoreResult<Batch | null>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .select(BATCH_COLUMNS)
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return fail(error);
  return { data: (data as Batch | null) ?? null, error: null };
}

export async function storeFindActiveBatchById(id: string): Promise<StoreResult<Batch | null>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .select(BATCH_COLUMNS)
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return fail(error);
  return { data: (data as Batch | null) ?? null, error: null };
}

export async function storeSlugExists(slug: string): Promise<StoreResult<boolean>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (error) return fail(error);
  return { data: Boolean(data), error: null };
}

export async function storeInsertBatch(row: BatchRowInsert): Promise<StoreResult<Batch>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .insert(row)
    .select(BATCH_COLUMNS)
    .single();
  if (error) return fail(error);
  if (!data) return fail({ message: "Insert returned no row." });
  return { data: data as Batch, error: null };
}

export async function storeUpdateBatch(id: string, patch: BatchRowPatch): Promise<StoreResult<Batch | null>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .update(patch)
    .eq("id", id)
    .is("deleted_at", null)
    .select(BATCH_COLUMNS)
    .maybeSingle();
  if (error) return fail(error);
  return { data: (data as Batch | null) ?? null, error: null };
}

export async function storeSoftDeleteBatch(id: string): Promise<StoreResult<true>> {
  const { data, error } = await getSupabaseAdmin()
    .from("batches")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();
  if (error) return fail(error);
  if (!data) return fail({ message: "Batch was not found or was already deleted." });
  return { data: true, error: null };
}

export async function storeUploadLabReport(path: string, bytes: Uint8Array): Promise<StoreResult<true>> {
  const { error } = await getSupabaseAdmin()
    .storage.from(LAB_REPORTS_BUCKET)
    .upload(path, bytes, { contentType: "application/pdf", upsert: false });
  if (error) return fail(error);
  return { data: true, error: null };
}

export async function storeRemoveLabReport(path: string): Promise<void> {
  const { error } = await getSupabaseAdmin().storage.from(LAB_REPORTS_BUCKET).remove([path]);
  if (error) console.error(`Could not remove lab report at ${path}: ${error.message}`);
}

export async function storeCreateReportSignedUrl(path: string): Promise<StoreResult<string>> {
  const { data, error } = await getSupabaseAdmin()
    .storage.from(LAB_REPORTS_BUCKET)
    .createSignedUrl(path, LAB_REPORT_URL_TTL_SECONDS);
  if (error) return fail(error);
  if (!data?.signedUrl) return fail({ message: "Storage returned no signed URL." });
  return { data: data.signedUrl, error: null };
}
