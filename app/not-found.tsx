import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-4 py-12 sm:px-6">
      <header>
        <Logo />
      </header>

      <section className="sheet mt-6 px-5 py-7 sm:px-7" aria-labelledby="not-found-title">
        <span className="icon-disc" aria-hidden="true">
          <FileQuestion size={20} strokeWidth={2} />
        </span>
        <h1
          id="not-found-title"
          className="mt-5 font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.01em] text-ink"
        >
          This page doesn’t exist
        </h1>
        <p className="mt-2.5 text-ui leading-relaxed text-muted">
          Check the link, or scan the QR code on your SOHA pack to verify a batch.
        </p>
        <Link href="/" className="btn btn-primary mt-6 w-full">
          Go to SOHA Organics
        </Link>
      </section>
    </main>
  );
}
