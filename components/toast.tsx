"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

const VISIBLE_MS = 4200;
const EXIT_MS = 160;

/**
 * Single polite toast shown after create / edit / delete. Removes its query
 * flag from the URL on mount so a refresh does not replay the message.
 *
 * Enter/exit are CSS transitions driven by `data-open`, not keyframes, so
 * dismissing mid-enter reverses from the current position instead of jumping.
 */
export function Toast({ message, clearParam }: { message: string; clearParam?: string }) {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!clearParam) return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has(clearParam)) return;
    url.searchParams.delete(clearParam);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [clearParam]);

  // Two frames: the browser must paint the closed state before it can transition open.
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setOpen(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => setOpen(false), VISIBLE_MS);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setGone(true), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (gone) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        data-open={open ? "true" : "false"}
        className="toast pointer-events-auto flex max-w-full items-center gap-2.5 rounded-control border border-line bg-surface py-1.5 pl-2 pr-1 shadow-raised"
      >
        <span className="flex size-7 flex-none items-center justify-center rounded-full bg-brand-soft text-brand" aria-hidden="true">
          <Check size={15} strokeWidth={2.5} />
        </span>
        <span className="text-ui font-semibold text-ink">{message}</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex size-10 flex-none items-center justify-center rounded-lg text-muted transition-colors duration-150 ease-out hover:text-ink"
          aria-label="Dismiss notification"
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
