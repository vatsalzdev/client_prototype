"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, ServerCrash } from "lucide-react";

export default function AdminError({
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
    <div className="max-w-xl">
      <section className="sheet px-5 py-7 sm:px-7" aria-labelledby="admin-error-title">
        <span className="icon-disc" aria-hidden="true">
          <ServerCrash size={20} strokeWidth={2} />
        </span>
        <h1
          id="admin-error-title"
          className="mt-4 font-display text-h2 font-semibold leading-tight text-ink"
        >
          We couldn’t load this page
        </h1>
        <p className="mt-2 text-ui leading-relaxed text-muted">
          The batch data didn’t come back. Check that the Supabase environment variables are set, then
          try again.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
          <Link href="/admin" className="btn btn-ghost text-muted-on-bg">
            Back to batches
          </Link>
        </div>
      </section>
    </div>
  );
}
