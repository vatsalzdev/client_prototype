import type { Metadata } from "next";
import Link from "next/link";
import { PackageOpen, Plus } from "lucide-react";
import { BatchList, type BatchListRow } from "@/components/admin/batch-list";
import { Toast } from "@/components/toast";
import { listActiveBatches } from "@/lib/batches";
import { formatBatchDate, isExpiredOn, todayInIndia } from "@/lib/dates";

export const metadata: Metadata = { title: "Batches" };
export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ deleted?: string | string[] }>;
};

export default async function AdminBatchesPage({ searchParams }: Props) {
  const [params, batches] = await Promise.all([searchParams, listActiveBatches()]);
  const today = todayInIndia();

  const rows: BatchListRow[] = batches.map((batch) => ({
    id: batch.id,
    batchId: batch.batch_id,
    skuName: batch.sku_name,
    packingDate: formatBatchDate(batch.packing_date),
    expiryDate: formatBatchDate(batch.expiry_date),
    expired: isExpiredOn(batch.expiry_date, today),
  }));

  return (
    <>
      {params.deleted === "1" ? (
        <Toast message="Batch deleted. Its QR code no longer works." clearParam="deleted" />
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h2 font-semibold text-ink">Batches</h1>
          <p className="mt-1 text-meta text-muted-on-bg">
            {batches.length === 0
              ? "No active batches"
              : `${batches.length} active ${batches.length === 1 ? "batch" : "batches"}`}
          </p>
        </div>
        <Link href="/admin/new" className="btn btn-primary">
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          New batch
        </Link>
      </div>

      <section className="sheet mt-6 overflow-hidden" aria-label="Active batches">
        {batches.length === 0 ? (
          <div className="px-6 py-10 sm:px-8 sm:py-12">
            <span className="icon-disc" aria-hidden="true">
              <PackageOpen size={20} strokeWidth={2} />
            </span>
            <h2 className="mt-4 font-display text-h3 font-semibold text-ink">No batches yet</h2>
            <p className="mt-1.5 max-w-md text-ui text-muted">
              Register a batch to create its QR code and customer verification page.
            </p>
            <Link href="/admin/new" className="btn btn-primary mt-5">
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              Register the first batch
            </Link>
          </div>
        ) : (
          <BatchList rows={rows} />
        )}
      </section>
    </>
  );
}
