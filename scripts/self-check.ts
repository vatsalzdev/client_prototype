/**
 * Dependency-free self-check for the pure logic: slugs, dates, PDF validation,
 * form validation, rate limiting, session tokens and the demo PDF builder.
 * Run with `npm run check`.
 */
import assert from "node:assert/strict";
import {
  batchPublicUrl,
  normalizeSiteUrl,
  reorderMessage,
  shopHostname,
  whatsAppUrl,
} from "../lib/config";
import {
  formatBatchDate,
  formatDateTimeInIndia,
  isExpiredOn,
  isValidIsoDate,
  todayInIndia,
} from "../lib/dates";
import { MAX_PDF_BYTES, formatFileSize, hasPdfMagic, validatePdfFile } from "../lib/pdf";
import { createRateLimiter } from "../lib/rate-limit";
import { SESSION_MAX_AGE_SECONDS, signSessionToken, verifySessionToken } from "../lib/session";
import { SLUG_ALPHABET, SLUG_PATTERN, generateSlug, isSlug } from "../lib/slug";
import { batchFieldsSchema, fieldErrorsFromZod, isUuid, loginSchema } from "../lib/validation";
import { buildDemoLabReportPdf } from "./demo-pdf";

let passed = 0;
async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed += 1;
  console.log(`  ok  ${name}`);
}

async function main() {
  console.log("Slugs");
  await check("8 chars, lowercase, no ambiguous characters", () => {
    for (const banned of ["0", "1", "i", "l", "o"]) assert.ok(!SLUG_ALPHABET.includes(banned));
    for (let i = 0; i < 300; i += 1) {
      const slug = generateSlug();
      assert.equal(slug.length, 8);
      assert.match(slug, SLUG_PATTERN);
      assert.ok(isSlug(slug));
    }
    assert.ok(!isSlug("ABCDEFGH"));
    assert.ok(!isSlug("abc2345"));
    assert.ok(!isSlug("abc2345i"));
  });

  console.log("Dates (IST)");
  await check("formats dates without timezone drift", () => {
    assert.equal(formatBatchDate("2026-12-12"), "12 Dec 2026");
    assert.equal(formatBatchDate("2027-01-05"), "5 Jan 2027");
    assert.equal(formatBatchDate("not-a-date"), "not-a-date");
  });
  await check("rejects impossible calendar dates", () => {
    assert.ok(isValidIsoDate("2026-02-28"));
    assert.ok(isValidIsoDate("2024-02-29"));
    assert.ok(!isValidIsoDate("2026-02-29"));
    assert.ok(!isValidIsoDate("2026-04-31"));
    assert.ok(!isValidIsoDate("2026-13-01"));
    assert.ok(!isValidIsoDate("12-12-2026"));
  });
  await check("today in India rolls over at IST midnight, not UTC", () => {
    assert.equal(todayInIndia(new Date("2026-12-19T18:29:00Z")), "2026-12-19");
    assert.equal(todayInIndia(new Date("2026-12-19T18:31:00Z")), "2026-12-20");
  });
  await check("expiry status is inclusive of the best-before day", () => {
    assert.equal(isExpiredOn("2026-12-20", "2026-12-20"), false);
    assert.equal(isExpiredOn("2026-12-19", "2026-12-20"), true);
    assert.equal(isExpiredOn("2027-01-01", "2026-12-20"), false);
  });
  await check("formats admin timestamps in IST", () => {
    assert.equal(formatDateTimeInIndia("2026-12-20T10:45:00Z"), "20 Dec 2026, 4:15 pm");
  });

  console.log("Config and links");
  await check("site URL has no trailing slash", () => {
    assert.equal(normalizeSiteUrl("https://trace.sohaorganics.in///"), "https://trace.sohaorganics.in");
    assert.equal(normalizeSiteUrl(undefined), "http://localhost:3000");
  });
  await check("QR URL and reorder WhatsApp link are built exactly", () => {
    assert.ok(batchPublicUrl("fm2k7x9a").endsWith("/b/fm2k7x9a"));
    const message = reorderMessage("Foxtail Millet Flour", "FMF-2026-014");
    assert.equal(message, "Hi SOHA Organics, I'd like to reorder Foxtail Millet Flour (Batch FMF-2026-014).");
    const href = whatsAppUrl(message, "919319437333");
    assert.ok(href.startsWith("https://wa.me/919319437333?text="));
    const encoded = href.split("?text=")[1];
    assert.equal(encoded.includes(" "), false, "spaces must be URL-encoded");
    assert.equal(decodeURIComponent(encoded), message);
  });
  await check("shop hostname strips www", () => {
    assert.equal(shopHostname(), "sohaorganics.in");
  });

  console.log("PDF validation");
  const pdfHeader = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
  await check("accepts a real PDF under 5 MB", () => {
    assert.equal(validatePdfFile({ name: "a.pdf", type: "application/pdf", size: 1024, header: pdfHeader }), null);
  });
  await check("rejects wrong MIME, fake magic bytes, oversize and empty files", () => {
    assert.match(validatePdfFile({ name: "a.pdf", type: "text/plain", size: 1024, header: pdfHeader }) ?? "", /Only PDF/);
    assert.match(validatePdfFile({ name: "a.pdf", type: "application/pdf", size: 1024, header: new TextEncoder().encode("<html") }) ?? "", /valid PDF/);
    assert.match(validatePdfFile({ name: "a.pdf", type: "application/pdf", size: MAX_PDF_BYTES + 1, header: pdfHeader }) ?? "", /5 MB/);
    assert.match(validatePdfFile({ name: "a.pdf", type: "application/pdf", size: 0, header: pdfHeader }) ?? "", /empty/);
    assert.equal(hasPdfMagic(new Uint8Array([0x25, 0x50])), false);
    assert.equal(formatFileSize(5 * 1024 * 1024), "5.0 MB");
  });

  console.log("Form validation");
  await check("accepts a valid batch and trims fields", () => {
    const result = batchFieldsSchema.safeParse({
      batchId: "  FMF-2026-014 ",
      skuName: " Foxtail Millet Flour ",
      fpoOrigin: "Kumaon Highlands FPO, Almora, Uttarakhand",
      packingDate: "2026-12-12",
      expiryDate: "2027-06-12",
    });
    assert.ok(result.success);
    if (result.success) assert.equal(result.data.batchId, "FMF-2026-014");
  });
  await check("expiry must be after packing, with the error on expiryDate", () => {
    const result = batchFieldsSchema.safeParse({
      batchId: "FMF-2026-014",
      skuName: "Foxtail Millet Flour",
      fpoOrigin: "Kumaon Highlands FPO, Almora, Uttarakhand",
      packingDate: "2026-12-12",
      expiryDate: "2026-12-12",
    });
    assert.equal(result.success, false);
    if (!result.success) {
      const errors = fieldErrorsFromZod(result.error);
      assert.match(errors.expiryDate ?? "", /after 12 Dec 2026/);
      assert.equal(errors.batchId, undefined);
    }
  });
  await check("rejects missing fields and bad batch IDs", () => {
    const empty = batchFieldsSchema.safeParse({ batchId: "", skuName: "", fpoOrigin: "", packingDate: "", expiryDate: "" });
    assert.equal(empty.success, false);
    if (!empty.success) {
      const errors = fieldErrorsFromZod(empty.error);
      assert.ok(errors.batchId && errors.skuName && errors.fpoOrigin && errors.packingDate && errors.expiryDate);
    }
    const badId = batchFieldsSchema.safeParse({
      batchId: "-bad id",
      skuName: "Flour",
      fpoOrigin: "Some FPO",
      packingDate: "2026-12-12",
      expiryDate: "2027-01-01",
    });
    assert.equal(badId.success, false);
  });
  await check("login password must be present", () => {
    assert.equal(loginSchema.safeParse({ password: "" }).success, false);
    assert.equal(loginSchema.safeParse({ password: "secret" }).success, true);
  });
  await check("uuid check", () => {
    assert.ok(isUuid("3f1c5a9e-2b7d-4c1e-9f2a-1a2b3c4d5e6f"));
    assert.ok(!isUuid("not-a-uuid"));
    assert.ok(!isUuid("fm2k7x9a"));
  });

  console.log("Login rate limiter");
  await check("blocks after 5 failures, resets on success, reopens after the window", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ max: 5, windowMs: 1000, now: () => now });
    for (let i = 0; i < 5; i += 1) {
      assert.equal(limiter.check("ip").allowed, true);
      limiter.recordFailure("ip");
    }
    const blocked = limiter.check("ip");
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
    assert.equal(limiter.check("other-ip").allowed, true);
    now += 1001;
    assert.equal(limiter.check("ip").allowed, true);
    limiter.recordFailure("ip");
    limiter.reset("ip");
    assert.equal(limiter.check("ip").allowed, true);
  });

  console.log("Session tokens");
  await check("signs and verifies a 7-day admin token; rejects tampering, wrong secret and expiry", async () => {
    process.env.SESSION_SECRET = "self-check-secret-that-is-long-enough-1234567890";
    const token = await signSessionToken();
    assert.equal(token.split(".").length, 3);
    assert.equal(await verifySessionToken(token), true);
    assert.equal(await verifySessionToken(`${token}x`), false);
    assert.equal(await verifySessionToken("not.a.token"), false);

    const expired = await signSessionToken(new Date(Date.now() - (SESSION_MAX_AGE_SECONDS + 60) * 1000));
    assert.equal(await verifySessionToken(expired), false);

    process.env.SESSION_SECRET = "a-different-secret-that-is-also-long-enough-1234567890";
    assert.equal(await verifySessionToken(token), false);
  });
  await check("fails closed when SESSION_SECRET is missing or too short", async () => {
    process.env.SESSION_SECRET = "too-short";
    await assert.rejects(() => signSessionToken());
    assert.equal(await verifySessionToken("anything"), false);
    delete process.env.SESSION_SECRET;
  });

  console.log("Demo lab report PDF");
  await check("demo PDF has valid magic bytes, xref offset and EOF", () => {
    const bytes = buildDemoLabReportPdf("SOHA Organics - Demo Lab Report", ["Sample: Foxtail Millet Flour", "(test) \\ line"]);
    assert.equal(hasPdfMagic(bytes.subarray(0, 5)), true);
    const text = Buffer.from(bytes).toString("latin1");
    assert.ok(text.endsWith("%%EOF\n"));
    const startxref = Number(/startxref\n(\d+)\n%%EOF/.exec(text)?.[1]);
    assert.ok(startxref > 0);
    assert.equal(text.slice(startxref, startxref + 4), "xref");
    assert.match(text, /\/Length \d+ >>\nstream\n/);
  });

  console.log(`\n${passed} checks passed.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
