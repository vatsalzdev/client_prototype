const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const INDIA_TIME_ZONE = "Asia/Kolkata";

/** True for a real calendar date in YYYY-MM-DD form (rejects 2026-02-30). */
export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/** "2026-12-12" -> "12 Dec 2026". Pure string math, no timezone drift. */
export function formatBatchDate(iso: string): string {
  const match = ISO_DATE_PATTERN.exec(iso);
  if (!match) return iso;
  const day = Number(match[3]);
  const month = Number(match[2]);
  if (!isValidIsoDate(iso)) return iso;
  return `${day} ${MONTHS[month - 1]} ${match[1]}`;
}

/** Today's calendar date in India (IST) as YYYY-MM-DD. */
export function todayInIndia(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** A batch is expired once its best-before date is in the past (IST). */
export function isExpiredOn(expiryDate: string, todayIso: string): boolean {
  return expiryDate < todayIso;
}

/** ISO timestamp -> "20 Dec 2026, 4:15 pm" in IST. */
export function formatDateTimeInIndia(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: INDIA_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\b(am|pm)\b/i, (m) => m.toLowerCase());
}
