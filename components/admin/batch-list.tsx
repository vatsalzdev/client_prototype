"use client";

import { useDeferredValue, useId, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search, X } from "lucide-react";
import { StatusChip } from "@/components/admin/status-chip";

export type BatchListRow = {
  id: string;
  batchId: string;
  skuName: string;
  packingDate: string;
  expiryDate: string;
  expired: boolean;
};

const DESKTOP_GRID =
  "md:grid-cols-[minmax(9.25rem,1.1fr)_minmax(0,1.5fr)_6.5rem_6.5rem_auto_1rem]";

/** Search box + responsive batch rows. Filters instantly on batch ID or SKU. */
export function BatchList({ rows }: { rows: BatchListRow[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();

  const needle = deferredQuery.trim().toLowerCase();
  const filtered = needle
    ? rows.filter(
        (row) =>
          row.batchId.toLowerCase().includes(needle) || row.skuName.toLowerCase().includes(needle),
      )
    : rows;
  const searching = query.trim().length > 0;

  return (
    <div>
      <div className="border-b border-line p-4 sm:px-5">
        <div className="relative max-w-md">
          <label htmlFor={searchId} className="sr-only">
            Search batches by batch ID or SKU
          </label>
          <Search
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            id={searchId}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by batch ID or SKU"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            className="input pl-10 pr-11"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-control text-muted"
              aria-label="Clear search"
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {searching ? `${filtered.length} of ${rows.length} batches match` : ""}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-10 sm:px-6">
          <p className="text-ui font-semibold text-ink">No batches match “{query.trim()}”</p>
          <p className="mt-1 max-w-md text-meta text-muted">
            Check the spelling, or search by batch ID or SKU name instead.
          </p>
          <button type="button" onClick={() => setQuery("")} className="btn btn-secondary mt-4">
            Clear search
          </button>
        </div>
      ) : (
        <>
          {/* Desktop: each row is one link, so keyboard focus rings the whole row. */}
          <div className="hidden md:block">
            <div
              aria-hidden="true"
              className={`grid ${DESKTOP_GRID} items-center gap-3 border-b border-line px-5 py-3 text-label font-semibold text-muted`}
            >
              <span>Batch ID</span>
              <span>SKU</span>
              <span>Packing date</span>
              <span>Expiry date</span>
              <span>Status</span>
              <span />
            </div>
            <ul>
              {filtered.map((row) => (
                <li key={row.id} className="border-b border-line last:border-b-0">
                  <Link
                    href={`/admin/batches/${row.id}`}
                    className={`row-hover grid ${DESKTOP_GRID} items-center gap-3 px-5 py-3 focus-visible:-outline-offset-2`}
                  >
                    <span className="truncate text-ui font-semibold text-brand">{row.batchId}</span>
                    <span className="truncate text-ui text-ink" title={row.skuName}>
                      {row.skuName}
                    </span>
                    <span className="tnum whitespace-nowrap text-ui text-muted">{row.packingDate}</span>
                    <span className="tnum whitespace-nowrap text-ui text-muted">{row.expiryDate}</span>
                    <span>
                      <StatusChip expired={row.expired} />
                    </span>
                    <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="text-muted" />
                    <span className="sr-only">Open batch {row.batchId}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile: stacked rows. */}
          <ul className="md:hidden">
            {filtered.map((row) => (
              <li key={row.id} className="border-b border-line last:border-b-0">
                <Link
                  href={`/admin/batches/${row.id}`}
                  className="row-hover flex items-center gap-3 px-4 py-4 focus-visible:-outline-offset-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ui font-semibold text-brand">{row.batchId}</span>
                    <span className="mt-0.5 block truncate text-ui text-ink">{row.skuName}</span>
                    <span className="tnum mt-1 block text-meta text-muted">
                      Packed {row.packingDate}, best before {row.expiryDate}
                    </span>
                    <span className="mt-2 block">
                      <StatusChip expired={row.expired} />
                    </span>
                  </span>
                  <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="flex-none text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
