import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="max-w-xl">
      <section className="sheet px-5 py-7 sm:px-7" aria-labelledby="admin-not-found-title">
        <span className="icon-disc" aria-hidden="true">
          <FileQuestion size={20} strokeWidth={2} />
        </span>
        <h1
          id="admin-not-found-title"
          className="mt-4 font-display text-h2 font-semibold leading-tight text-ink"
        >
          Batch not found
        </h1>
        <p className="mt-2 text-ui leading-relaxed text-muted">
          This batch doesn’t exist, or it was deleted. Deleted batches are hidden from the list and
          their QR codes stop working.
        </p>
        <Link href="/admin" className="btn btn-primary mt-6">
          Back to batches
        </Link>
      </section>
    </div>
  );
}
