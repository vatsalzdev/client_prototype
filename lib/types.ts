export type Batch = {
  id: string;
  slug: string;
  batch_id: string;
  sku_name: string;
  fpo_origin: string;
  packing_date: string;
  expiry_date: string;
  lab_report_path: string | null;
  deleted_at: string | null;
  created_at: string;
};

export type BatchFields = {
  batchId: string;
  skuName: string;
  fpoOrigin: string;
  packingDate: string;
  expiryDate: string;
};

/** Everything the public verification page is allowed to know. No storage paths. */
export type PublicBatch = {
  slug: string;
  batchId: string;
  skuName: string;
  fpoOrigin: string;
  packingDate: string;
  expiryDate: string;
  hasLabReport: boolean;
};

export function toPublicBatch(batch: Batch): PublicBatch {
  return {
    slug: batch.slug,
    batchId: batch.batch_id,
    skuName: batch.sku_name,
    fpoOrigin: batch.fpo_origin,
    packingDate: batch.packing_date,
    expiryDate: batch.expiry_date,
    hasLabReport: Boolean(batch.lab_report_path),
  };
}
