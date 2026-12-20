import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, ExternalLink, FileText, Pencil } from "lucide-react";
import { CopyButton } from "@/components/admin/copy-button";
import { DeleteBatchButton } from "@/components/admin/delete-batch-button";
import { StatusChip } from "@/components/admin/status-chip";
import { Toast } from "@/components/toast";
import { getActiveBatchById } from "@/lib/batches";
import { batchPublicUrl } from "@/lib/config";
import { formatBatchDate, formatDateTimeInIndia, isExpiredOn, todayInIndia } from "@/lib/dates";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string | string[]; updated?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const batch = await getActiveBatchById(id);
  return { title: batch ? batch.sku_name : "Batch not found" };
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-3.5 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-meta text-muted">{label}</dt>
      <dd className="text-ui font-semibold text-ink sm:text-right">{children}</dd>
    </div>
  );
}

export default async function BatchDetailPage({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const batch = await getActiveBatchById(id);
  if (!batch) notFound();

  const today = todayInIndia();
  const expired = isExpiredOn(batch.expiry_date, today);
  const publicUrl = batchPublicUrl(batch.slug);
  const created = query.created === "1";
  const updated = query.updated === "1";

  return (
    <>
      {created ? <Toast message="Batch created. Its QR code is ready." clearParam="created" /> : null}
      {updated ? <Toast message="Changes saved." clearParam="updated" /> : null}

      <Link href="/admin" className="back-link">
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        Batches
      </Link>

      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="font-display text-h2 font-semibold text-ink [text-wrap:balance]">
              {batch.sku_name}
            </h1>
            <StatusChip expired={expired} />
          </div>
          <p className="mt-1.5 text-ui text-muted-on-bg">
            Batch <span className="font-semibold text-ink">{batch.batch_id}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/admin/batches/${batch.id}/edit`} className="btn btn-secondary">
            <Pencil size={15} strokeWidth={2} aria-hidden="true" />
            Edit
          </Link>
          <DeleteBatchButton batchId={batch.id} skuName={batch.sku_name} />
        </div>
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <section className="sheet" aria-labelledby="batch-details-title">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h2 id="batch-details-title" className="font-display text-h3 font-semibold text-ink">
              Batch details
            </h2>
          </div>

          <dl className="px-5 pb-2 sm:px-6">
            <DetailRow label="Batch ID">
              <span className="tnum">{batch.batch_id}</span>
            </DetailRow>
            <DetailRow label="FPO farm origin">
              <span className="font-display text-[1.0625rem] font-semibold leading-snug">
                {batch.fpo_origin}
              </span>
            </DetailRow>
            <DetailRow label="Packed on">
              <span className="tnum">{formatBatchDate(batch.packing_date)}</span>
            </DetailRow>
            <DetailRow label="Best before">
              <span className="tnum">{formatBatchDate(batch.expiry_date)}</span>
            </DetailRow>
            <DetailRow label="Added">
              <span className="tnum font-medium text-muted">{formatDateTimeInIndia(batch.created_at)}</span>
            </DetailRow>
          </dl>

          <div className="border-t border-line px-5 py-5 sm:px-6">
            {batch.lab_report_path ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="icon-disc" aria-hidden="true">
                    <FileText size={19} strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-ui font-semibold text-ink">Lab report</p>
                    <p className="text-meta text-muted">PDF document</p>
                  </div>
                </div>
                <a
                  href={`/api/report/${batch.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary px-3.5"
                >
                  <ExternalLink size={15} strokeWidth={2} aria-hidden="true" />
                  View lab report
                </a>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-sm text-meta text-muted">
                  No lab report attached. Customers won’t see a lab report section on the verification
                  page.
                </p>
                <Link href={`/admin/batches/${batch.id}/edit`} className="btn btn-ghost px-3 text-brand">
                  Add lab report
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="sheet" aria-labelledby="qr-title">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h2 id="qr-title" className="font-display text-h3 font-semibold text-ink">
              QR code
            </h2>
          </div>

          <div className="px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="w-[164px] flex-none rounded-control border border-line p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/qr/${batch.slug}?format=png`}
                  alt={`QR code for ${batch.sku_name}, batch ${batch.batch_id}`}
                  width={148}
                  height={148}
                  className="block h-auto w-full"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-ui font-semibold text-ink">Scan to verify</p>
                <p className="mt-1 text-meta text-muted">
                  Opens the customer page with batch facts and the lab report.
                </p>

                <p className="mt-4 text-label font-semibold text-muted">Public link</p>
                <p className="mt-1.5 break-all text-meta text-ink">{publicUrl}</p>
                <CopyButton text={publicUrl} className="mt-3" />
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-line pt-5">
              <p className="text-meta font-semibold text-ink">Print files</p>
              <a href={`/api/qr/${batch.slug}?format=png`} className="btn btn-primary w-full">
                <Download size={16} strokeWidth={2} aria-hidden="true" />
                Download PNG (high-res)
              </a>
              <a href={`/api/qr/${batch.slug}?format=jpeg`} className="btn btn-secondary w-full">
                <Download size={16} strokeWidth={2} aria-hidden="true" />
                Download JPEG
              </a>
              <a href={`/api/qr/${batch.slug}?format=webp`} className="btn btn-secondary w-full">
                <Download size={16} strokeWidth={2} aria-hidden="true" />
                Download WEBP
              </a>
              <a href={`/api/qr/${batch.slug}?format=svg`} className="btn btn-ghost w-full">
                <Download size={16} strokeWidth={2} aria-hidden="true" />
                Download SVG (print-ready)
              </a>
              <p className="text-meta text-muted">
                Black on white, error correction M. PNG, JPEG and WEBP are 2000 × 2000 px; the SVG is
                vector and scales for print.
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
