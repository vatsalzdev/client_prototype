"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CircleAlert, LoaderCircle, Trash2 } from "lucide-react";
import { deleteBatchAction } from "@/app/admin/(app)/actions";
import { cn } from "@/lib/cn";

/** "Delete" button + native <dialog> confirm for soft-deleting a batch. */
export function DeleteBatchButton({ batchId, skuName }: { batchId: string; skuName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  function openDialog() {
    setError(null);
    setClosing(false);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    const dialog = dialogRef.current;
    if (!dialog || pending || closing) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      dialog.close();
      setClosing(false);
    }, 150);
  }

  function confirmDelete() {
    if (pending) return;
    startTransition(async () => {
      const result = await deleteBatchAction(batchId);
      if (result && !result.ok) setError(result.error);
    });
  }

  return (
    <>
      <button type="button" className="btn btn-danger-outline" onClick={openDialog}>
        <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
        Delete
      </button>

      <dialog
        ref={dialogRef}
        className={cn("dialog", closing && "dialog-closing")}
        aria-labelledby="delete-batch-title"
        aria-describedby="delete-batch-description"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className="p-5 sm:p-6">
          <span
            className="flex size-10 items-center justify-center rounded-control bg-danger-soft text-danger"
            aria-hidden="true"
          >
            <Trash2 size={19} strokeWidth={2} />
          </span>
          <h2 id="delete-batch-title" className="mt-4 font-display text-h3 font-semibold text-ink">
            Delete this batch?
          </h2>
          <p id="delete-batch-description" className="mt-2 text-ui text-muted">
            <span className="font-semibold text-ink">{skuName}</span> will disappear from your list. Its
            QR code and public verification page will stop working straight away. The record stays in
            the database, hidden.
          </p>

          {error ? (
            <p role="alert" className="mt-3 flex items-start gap-2 text-meta font-medium text-danger">
              <CircleAlert size={14} strokeWidth={2} className="mt-0.5 flex-none" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-secondary" onClick={closeDialog} disabled={pending} autoFocus>
              Keep batch
            </button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={pending}>
              {pending ? (
                <LoaderCircle size={16} strokeWidth={2} className="motion-safe:animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
              )}
              {pending ? "Deleting…" : "Delete batch"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
