"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MessageCircle, RotateCcw, ServerCrash } from "lucide-react";
import { Logo } from "@/components/logo";
import { whatsAppUrl } from "@/lib/config";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-4 py-12 sm:px-6">
      <header>
        <Logo />
      </header>

      <section className="sheet mt-6 px-5 py-7 sm:px-7" aria-labelledby="error-title">
        <span className="icon-disc" aria-hidden="true">
          <ServerCrash size={20} strokeWidth={2} />
        </span>
        <h1
          id="error-title"
          className="mt-5 font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.01em] text-ink"
        >
          This page didn’t load
        </h1>
        <p className="mt-2.5 text-ui leading-relaxed text-muted">
          Something went wrong on our side. Check your connection and try again.
        </p>

        <button type="button" onClick={reset} className="btn btn-primary mt-6 w-full">
          <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
          Try again
        </button>
        <a
          href={whatsAppUrl("Hi SOHA Organics, the batch verification page isn’t loading for me.")}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost mt-1.5 w-full text-brand"
        >
          <MessageCircle size={17} strokeWidth={2} aria-hidden="true" />
          Ask us on WhatsApp
        </a>
      </section>

      <Link href="/" className="link mt-6 inline-flex min-h-11 items-center self-start text-ui font-semibold">
        Go to SOHA Organics
      </Link>
    </main>
  );
}
