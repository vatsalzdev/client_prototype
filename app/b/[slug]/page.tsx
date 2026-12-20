import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, FileText, MessageCircle } from "lucide-react";
import { Logo } from "@/components/logo";
import { getPublicBatchBySlug } from "@/lib/batches";
import {
  brandShopUrl,
  reorderMessage,
  shopHostname,
  whatsAppUrl,
} from "@/lib/config";
import { formatBatchDate, isExpiredOn, todayInIndia } from "@/lib/dates";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "SOHA Organics — Verified batch, traced to the farm",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const batch = await getPublicBatchBySlug(slug);

  if (!batch) {
    return {
      title: "Batch not found",
      description: "We couldn’t verify this batch. Contact SOHA Organics on WhatsApp and we’ll check it for you.",
      robots: { index: false, follow: false },
    };
  }

  const title = `${batch.skuName} — Verified batch`;
  const description = `Batch ${batch.batchId}, sourced from ${batch.fpoOrigin}. Packed ${formatBatchDate(batch.packingDate)}, best before ${formatBatchDate(batch.expiryDate)}.`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: `/b/${batch.slug}` },
    openGraph: {
      type: "website",
      siteName: "SOHA Organics",
      locale: "en_IN",
      url: `/b/${batch.slug}`,
      title: `${title} · SOHA Organics`,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · SOHA Organics`,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

function FactRow({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-line py-3.5">
      <dt className="flex-none pt-px text-ui text-muted">{label}</dt>
      <dd className="min-w-0 text-right">
        <span className="tnum block break-words text-ui font-semibold text-ink">{value}</span>
        {status ? <span className="mt-1 block">{status}</span> : null}
      </dd>
    </div>
  );
}

function StatusText({ expired }: { expired: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-meta font-semibold ${
        expired ? "text-danger" : "text-brand"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 flex-none rounded-full ${expired ? "bg-danger" : "bg-brand"}`}
      />
      {expired ? "Expired" : "Within date"}
    </span>
  );
}

export default async function BatchVerificationPage({ params }: Props) {
  const { slug } = await params;
  const batch = await getPublicBatchBySlug(slug);
  if (!batch) notFound();

  const today = todayInIndia();
  const expired = isExpiredOn(batch.expiryDate, today);
  const packedOn = formatBatchDate(batch.packingDate);
  const bestBefore = formatBatchDate(batch.expiryDate);
  const whatsAppHref = whatsAppUrl(reorderMessage(batch.skuName, batch.batchId));

  return (
    <>
      <main
        className="mx-auto w-full max-w-[480px] px-4 pt-5 sm:px-6 sm:pt-8"
        style={{ paddingBottom: "calc(156px + env(safe-area-inset-bottom))" }}
      >
        <header className="rise flex flex-col items-start gap-1.5" style={{ "--rise-delay": "0ms" } as React.CSSProperties}>
          <Logo />
          <p className="text-meta text-muted-on-bg">Sustainable. Organic. Healthy. Affordable.</p>
        </header>

        <article className="sheet rise mt-6 overflow-hidden" style={{ "--rise-delay": "70ms" } as React.CSSProperties}>
          <div className="px-5 pb-6 pt-6 sm:px-7 sm:pt-7">
            <p className="flex items-center gap-2 text-meta font-semibold text-brand">
              <span
                className="flex size-5 flex-none items-center justify-center rounded-full bg-brand-soft"
                aria-hidden="true"
              >
                <Check size={13} strokeWidth={2.5} />
              </span>
              Verified batch
            </p>

            <h1
              id="sku-name"
              className="mt-4 font-display text-h1 font-semibold text-ink [text-wrap:balance]"
            >
              {batch.skuName}
            </h1>

            <div className="mt-6 border-l-2 border-brand pl-3.5">
              <p className="text-label font-semibold text-muted">Farm origin</p>
              {/* 20px on phones keeps 55+ character FPO names to three lines; h2 from 640px. */}
              <p className="mt-1 font-display text-[1.25rem] font-medium leading-[1.35] text-ink [text-wrap:pretty] sm:text-h2 sm:leading-snug">
                {batch.fpoOrigin}
              </p>
            </div>
          </div>

          <dl className="rise px-5 sm:px-7" style={{ "--rise-delay": "150ms" } as React.CSSProperties}>
            <FactRow label="Batch ID" value={batch.batchId} />
            <FactRow label="Packed on" value={packedOn} />
            <FactRow label="Best before" value={bestBefore} status={<StatusText expired={expired} />} />
          </dl>

          {batch.hasLabReport ? (
            <div
              className="rise border-t border-line px-5 py-5 sm:px-7"
              style={{ "--rise-delay": "220ms" } as React.CSSProperties}
            >
              <a
                href={`/api/report/${batch.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="lab-row -m-2 flex min-h-14 items-center gap-3 rounded-control p-2"
              >
                <span className="icon-disc" aria-hidden="true">
                  <FileText size={19} strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-ui font-semibold text-ink">Lab report</span>
                  <span className="mt-0.5 block text-meta text-muted">PDF document</span>
                </span>
                <span className="flex flex-none items-center gap-1 whitespace-nowrap text-meta font-semibold text-brand">
                  View lab report
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
              {/* Aligns with the "Lab report" title column: 40px disc + 12px gap. */}
              <p className="mt-3 pl-[52px] text-meta text-muted [text-wrap:balance]">
                Independently tested for quality and safety.
              </p>
            </div>
          ) : null}
        </article>

        <footer className="rise mt-6" style={{ "--rise-delay": "280ms" } as React.CSSProperties}>
          <p className="text-meta leading-relaxed text-muted-on-bg">
            Sourced from Farmer Producer Organizations. Packed in Noida.
          </p>
          <a
            href={brandShopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link mt-2 inline-flex min-h-11 items-center gap-1 text-ui font-semibold"
          >
            {shopHostname()}
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
          </a>
        </footer>
      </main>

      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-1.5 px-4 pb-2.5 pt-3 sm:px-6">
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary w-full"
          >
            <MessageCircle size={18} strokeWidth={2} aria-hidden="true" />
            Reorder on WhatsApp
          </a>
          <a
            href={brandShopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost w-full text-brand"
          >
            Order on website
            <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}
