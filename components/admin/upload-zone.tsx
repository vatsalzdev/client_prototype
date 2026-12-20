"use client";

import { useRef, useState, type DragEvent } from "react";
import { CircleAlert, FileText, Upload, X } from "lucide-react";
import { formatFileSize } from "@/lib/pdf";

type UploadZoneProps = {
  id: string;
  file: File | null;
  onSelect: (file: File | null) => void;
  error?: string;
  replacing?: boolean;
};

/**
 * Drag-and-drop + keyboard PDF zone. The real <input type="file"> stays in the
 * DOM (visually hidden) so click, Enter and Space all open the file picker.
 */
export function UploadZone({ id, file, onSelect, error, replacing = false }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(" ");

  function takeFiles(files: FileList | null) {
    const next = files?.[0];
    if (next) onSelect(next);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    if (!dragging) setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    takeFiles(event.dataTransfer.files);
  }

  return (
    <div>
      <div
        className="upload-zone p-4"
        data-dragging={dragging ? "true" : "false"}
        data-invalid={error ? "true" : "false"}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={id}
          name={id}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            takeFiles(event.target.files);
            event.target.value = "";
          }}
        />

        {file ? (
          <div className="flex items-center gap-3">
            <span className="icon-disc" aria-hidden="true">
              <FileText size={20} strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor={id} className="block cursor-pointer truncate text-ui font-semibold text-ink" title={file.name}>
                {file.name}
              </label>
              <p className="mt-0.5 text-meta text-muted">
                PDF, {formatFileSize(file.size)}, ready to upload
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                inputRef.current?.focus();
              }}
              className="btn btn-ghost min-h-11 flex-none px-3 text-meta text-muted"
              aria-label={`Remove ${file.name}`}
            >
              <X size={15} strokeWidth={2} aria-hidden="true" />
              Remove
            </button>
          </div>
        ) : (
          <label htmlFor={id} className="flex cursor-pointer items-center gap-3.5">
            <span className="flex size-10 flex-none items-center justify-center rounded-control bg-brand-soft text-brand" aria-hidden="true">
              <Upload size={19} strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-ui font-semibold text-ink">
                {dragging
                  ? "Drop to attach the PDF"
                  : replacing
                    ? "Drop a new PDF to replace the current report"
                    : "Drop the lab report PDF here"}
              </span>
              <span id={hintId} className="mt-0.5 block text-meta text-muted">
                Or click to choose a file. PDF only, up to 5 MB. Optional.
              </span>
            </span>
          </label>
        )}
      </div>

      {file ? (
        <p id={hintId} className="mt-1.5 text-meta text-muted">
          Click the file name or drop another PDF to replace it.
        </p>
      ) : null}

      {error ? (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-meta font-medium text-danger">
          <CircleAlert size={14} strokeWidth={2} className="mt-0.5 flex-none" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
