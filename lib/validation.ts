import { z } from "zod";
import { isValidIsoDate, formatBatchDate } from "./dates";
import type { BatchFields } from "./types";

export const BATCH_FIELD_NAMES = ["batchId", "skuName", "fpoOrigin", "packingDate", "expiryDate"] as const;
export type BatchFieldName = (typeof BATCH_FIELD_NAMES)[number];
export type FieldErrors = Partial<Record<BatchFieldName | "labReport", string>>;

const BATCH_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 ._/-]*$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isoDateField(message: string) {
  return z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, message)
    .refine(isValidIsoDate, message);
}

export const batchFieldsSchema = z
  .object({
    batchId: z
      .string()
      .trim()
      .min(1, "Enter a batch ID.")
      .max(60, "Keep the batch ID to 60 characters or fewer.")
      .regex(BATCH_ID_PATTERN, "Use letters, numbers, spaces, or . _ / - only."),
    skuName: z
      .string()
      .trim()
      .min(2, "Enter the SKU name.")
      .max(120, "Keep the SKU name to 120 characters or fewer."),
    fpoOrigin: z
      .string()
      .trim()
      .min(2, "Enter the FPO farm origin.")
      .max(160, "Keep the farm origin to 160 characters or fewer."),
    packingDate: isoDateField("Enter a valid packing date."),
    expiryDate: isoDateField("Enter a valid expiry date."),
  })
  .superRefine((value, ctx) => {
    if (
      isValidIsoDate(value.packingDate) &&
      isValidIsoDate(value.expiryDate) &&
      value.expiryDate <= value.packingDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["expiryDate"],
        message: `Expiry date must be after ${formatBatchDate(value.packingDate)}.`,
      });
    }
  });

export const loginSchema = z.object({
  password: z
    .string()
    .min(1, "Enter the admin password.")
    .max(200, "That password is too long."),
});

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function fieldErrorsFromZod(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && (BATCH_FIELD_NAMES as readonly string[]).includes(key)) {
      const name = key as BatchFieldName;
      if (!fieldErrors[name]) fieldErrors[name] = issue.message;
    }
  }
  return fieldErrors;
}

export function readBatchFields(formData: FormData): BatchFields {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  return {
    batchId: read("batchId"),
    skuName: read("skuName"),
    fpoOrigin: read("fpoOrigin"),
    packingDate: read("packingDate"),
    expiryDate: read("expiryDate"),
  };
}

export function parseBatchFields(
  formData: FormData,
):
  | { ok: true; data: BatchFields }
  | { ok: false; fieldErrors: FieldErrors; values: BatchFields } {
  const values = readBatchFields(formData);
  const result = batchFieldsSchema.safeParse(values);
  if (!result.success) {
    return { ok: false, fieldErrors: fieldErrorsFromZod(result.error), values };
  }
  return { ok: true, data: result.data };
}
