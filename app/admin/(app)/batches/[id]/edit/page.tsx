import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BatchForm } from "@/components/admin/batch-form";
import { getActiveBatchById } from "@/lib/batches";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const batch = await getActiveBatchById(id);
  return { title: batch ? `Edit ${batch.sku_name}` : "Edit batch" };
}

export default async function EditBatchPage({ params }: Props) {
  const { id } = await params;
  const batch = await getActiveBatchById(id);
  if (!batch) notFound();

  return (
    <div className="max-w-2xl">
      <Link href={`/admin/batches/${batch.id}`} className="back-link">
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        {batch.batch_id}
      </Link>

      <h1 className="mt-3 font-display text-h2 font-semibold text-ink">Edit batch</h1>
      <p className="mt-1.5 text-ui text-muted-on-bg">
        Change batch details or replace the lab report. The QR code and its link stay the same.
      </p>
      <p className="mt-2 text-meta text-muted-on-bg">
        Verification link stays <span className="font-semibold text-ink">/b/{batch.slug}</span>
      </p>

      <section className="sheet mt-6 p-5 sm:p-7" aria-label="Edit batch details">
        <BatchForm
          mode="edit"
          batchId={batch.id}
          slug={batch.slug}
          hasExistingReport={Boolean(batch.lab_report_path)}
          initialValues={{
            batchId: batch.batch_id,
            skuName: batch.sku_name,
            fpoOrigin: batch.fpo_origin,
            packingDate: batch.packing_date,
            expiryDate: batch.expiry_date,
          }}
        />
      </section>
    </div>
  );
}
