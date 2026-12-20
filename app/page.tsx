import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { brandShopUrl, shopHostname } from "@/lib/config";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 py-6 sm:px-8 sm:py-8">
      <header>
        <Logo />
      </header>

      <section className="flex flex-1 flex-col justify-center py-16 sm:py-20" aria-labelledby="landing-title">
        <p className="rise text-meta font-semibold text-brand" style={{ "--rise-delay": "0ms" } as React.CSSProperties}>
          Batch Trace
        </p>
        <h1
          id="landing-title"
          className="rise mt-4 max-w-[13ch] font-display text-display font-semibold text-ink [text-wrap:balance] sm:text-[3.25rem] sm:leading-[1.02]"
          style={{ "--rise-delay": "70ms" } as React.CSSProperties}
        >
          Know where your food comes from.
        </h1>
        <p
          className="rise mt-5 max-w-[48ch] text-body text-muted-on-bg [text-wrap:pretty]"
          style={{ "--rise-delay": "140ms" } as React.CSSProperties}
        >
          Every SOHA Organics pack carries a batch code. Scan its QR code to see the batch details, the
          Farmer Producer Organization it was sourced from, and its lab report.
        </p>
        <div
          className="rise mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"
          style={{ "--rise-delay": "210ms" } as React.CSSProperties}
        >
          <a
            href={brandShopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary px-5"
          >
            Shop organic groceries
            <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
          </a>
          <p className="text-meta text-muted-on-bg">Sustainable. Organic. Healthy. Affordable.</p>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line pt-5 text-meta text-muted-on-bg">
        <p>Sourced from Farmer Producer Organizations. Packed in Noida.</p>
        <p className="font-semibold text-brand">{shopHostname()}</p>
      </footer>
    </main>
  );
}
