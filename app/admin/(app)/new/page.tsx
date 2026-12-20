import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BatchForm } from "@/components/admin/batch-form";
import { todayInIndia } from "@/lib/dates";

export const metadata: Metadata = { title: "New batch" };

export default function NewBatchPage() {
  return (
    <div className="max-w-2xl">
      <Link href="/admin" className="back-link">
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
        Batches
      </Link>

      <h1 className="mt-3 font-display text-h2 font-semibold text-ink">New batch</h1>
      <p className="mt-1.5 text-ui text-muted-on-bg">
        Register a batch to generate its QR code and customer verification page.
      </p>

      <section className="sheet mt-6 p-5 sm:p-7" aria-label="Batch details">
        <BatchForm mode="create" today={todayInIndia()} />
      </section>
    </div>
  );
}
