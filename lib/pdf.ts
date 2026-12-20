export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
export const PDF_MIME = "application/pdf";

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // "%PDF-"

export function hasPdfMagic(header: Uint8Array): boolean {
  if (header.length < PDF_MAGIC.length) return false;
  return PDF_MAGIC.every((byte, index) => header[index] === byte);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Server-side (and pre-flight client-side) PDF check: MIME type, size limit and
 * the `%PDF-` magic bytes. Returns a user-facing message, or null when valid.
 */
export function validatePdfFile(input: {
  name: string;
  type: string;
  size: number;
  header: Uint8Array;
}): string | null {
  if (input.type !== PDF_MIME) return "Only PDF files are accepted.";
  if (input.size <= 0) return "This file is empty.";
  if (input.size > MAX_PDF_BYTES) {
    return `This PDF is ${formatFileSize(input.size)}. The limit is 5 MB.`;
  }
  if (!hasPdfMagic(input.header)) return "This file isn’t a valid PDF. Export it again and re-upload.";
  return null;
}
