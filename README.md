# SOHA Batch Trace

Traceability MVP for SOHA Organics (Noida). Staff register a batch and attach its lab report; the app issues a QR code per batch; a shopper who scans the pack lands on a calm, server-rendered verification label at `/b/[slug]`.

- **Stack:** Next.js 15.5 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 3.4 · Supabase (Postgres + private Storage, service-role only) · `qrcode` · `jose` · `zod` · `lucide-react`
- **Design:** see [`DESIGN.md`](./DESIGN.md) for the brief, tokens and review notes. Audit reports and plans are in [`design-plans/`](./design-plans) and [`plans/`](./plans).

## Routes

| Route | Access | What it does |
| --- | --- | --- |
| `/` | Public | Minimal landing page, one shop link, no admin links. |
| `/b/[slug]` | Public | The customer verification label (noindex, OG meta, works without JS). Unknown or soft-deleted slug shows a calm not-found state. |
| `/api/report/[slug]` | Public | 302 to a fresh 60-minute signed URL for the lab report PDF; 404 when there is no report. |
| `/admin/login` | Public | Password gate. |
| `/admin` | Admin | Active batches, newest first, search by Batch ID or SKU. |
| `/admin/new` | Admin | Register a batch and optionally attach a PDF. |
| `/admin/batches/[id]` | Admin | Batch details, QR preview, PNG / JPEG / WEBP / SVG download, copy public link, edit, delete. |
| `/admin/batches/[id]/edit` | Admin | Edit all fields, replace the PDF, slug never changes. |
| `/api/qr/[slug]?format=png\|jpeg\|jpg\|webp\|svg` | Admin | 2000 × 2000 PNG, JPEG, WEBP or print-ready SVG, named `SOHA-{batch_id}.png/.jpg/.webp/.svg`. Encodes only `${NEXT_PUBLIC_SITE_URL}/b/${slug}`. |

## 1. Supabase setup

1. Create a Supabase project (any region close to India, e.g. `ap-south-1`).
2. Open **SQL Editor → New query**, paste the contents of [`supabase/migration.sql`](./supabase/migration.sql) and run it once. It creates:
   - `public.batches` with unique `slug` and `batch_id`, a slug-format check, an `expiry_date > packing_date` check and non-blank text checks;
   - a partial index for the admin list (`deleted_at is null`, newest first);
   - Row Level Security **enabled with no policies** — the anon/authenticated keys get nothing; every read and write goes through server code using the service-role key;
   - a **private** Storage bucket `lab-reports` (5 MB limit, `application/pdf` only). No storage policies are added on purpose; the server creates signed URLs with the service-role key.
3. In **Project Settings → API**, copy the project URL and the `service_role` key. They are used only on the server (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — never prefixed with `NEXT_PUBLIC_`).

## 2. Environment variables

Copy `.env.example` to `.env.local` and fill it in:

| Variable | Example | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://trace.sohaorganics.in` | Public base URL, no trailing slash. Used for QR codes, canonical/OG URLs and the admin Copy link. Inlined at build time. |
| `SUPABASE_URL` | `https://<ref>.supabase.co` | Project URL. Server only. |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ…` | Service-role key. Server only; bypasses RLS. |
| `ADMIN_PASSWORD` | long random string | Single shared admin password. |
| `SESSION_SECRET` | 32+ random characters | HS256 signing key for the admin session JWT. Shorter than 32 characters is treated as not configured. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `919319437333` | Digits only, with country code. Used in `wa.me` links. |
| `NEXT_PUBLIC_BRAND_SHOP_URL` | `https://sohaorganics.in/shop-now` | "Order on website" / "Shop organic groceries" link. Its hostname is shown as the link label. |

`NEXT_PUBLIC_*` values are baked into the build. After changing any of them you must rebuild/redeploy (in particular, changing `NEXT_PUBLIC_SITE_URL` changes what new QR downloads encode — already printed QR codes keep pointing at the old domain).

## 3. Run locally

Requires Node 20.12+ (Node 22 LTS recommended; `scripts/seed.ts` uses `process.loadEnvFile`).

```bash
npm install
npm run seed     # optional: two demo batches (one with a PDF, one expired without)
npm run dev      # http://localhost:3000
```

- `npm run seed` reads `.env.local` / `.env`, uploads a generated demo PDF for `FMF-2026-014` (Foxtail Millet Flour, in date, with report) and creates `GNO-2026-009` (Cold-Pressed Groundnut Oil, expired, no report). It is idempotent: batches are matched by `batch_id`, updated in place, and their existing slugs are kept.
- The admin session cookie is `Secure` and `HttpOnly`. Browsers treat `http://localhost` as a secure context, so sign-in works locally in Chrome/Firefox/Edge. If your browser refuses the cookie over plain `http://` on a LAN IP, use `localhost` or deploy behind HTTPS.
- Admin: open `/admin` → redirected to `/admin/login`.

Other scripts:

```bash
npm run check    # 20 pure-logic checks (dates, validation, QR SVG, reorder message, slug)
npm run build    # production build (type-checks too)
npm run start    # serve the production build
```

## 4. Deploy to Vercel

1. Push this folder to a Git repository and import it in Vercel (framework preset: Next.js; no build settings to change).
2. Add all seven environment variables from the table above to **Production** (and Preview if you use it) **before the first build**, because `NEXT_PUBLIC_*` values are inlined at build time. Set `NEXT_PUBLIC_SITE_URL` to the final public origin, e.g. `https://trace.sohaorganics.in`.
3. Deploy, add the custom domain, and wait for HTTPS.
4. Sign in at `https://<domain>/admin/login` and create a batch — or run `npm run seed` once from your machine with `.env.local` pointing at the production Supabase project and `NEXT_PUBLIC_SITE_URL` set to the production URL.
5. Print a test QR from any batch detail page and scan it with a phone before printing labels in bulk.

The Supabase service-role key is only read in server code (`lib/supabase.ts` is `server-only`), so it never reaches the browser bundle.

## 5. Swapping the logo and colours

- **Wordmark:** `components/logo.tsx` is the single place the logo is defined (public page, quiet states, landing, admin header, login). Replace the two `<span>`s with your SVG. The favicon is `app/icon.svg`; the Open Graph / Twitter image is `public/og-image.png` (1200 × 630) — replace it if colours or wordmark change.
- **Colours:** all tokens live in `app/globals.css` (`:root` CSS variables) and are mapped to Tailwind names in `tailwind.config.ts`. Change a value in `:root` (e.g. `--brand`, `--bg`, `--ink`, `--danger`) and every surface follows. `themeColor` in `app/layout.tsx` (`#eae7e2`) should match `--bg`.
- **Fonts:** `app/layout.tsx` loads Fraunces and Karla via `next/font/google`; the type scale lives in `tailwind.config.ts`.
- **Copy:** tagline, footer line and "Verified batch" live in `app/b/[slug]/page.tsx` and `app/b/[slug]/not-found.tsx`.

## 6. How it works

- **Auth:** `ADMIN_PASSWORD` is compared in constant time (`lib/auth.ts`). On success a 7-day HS256 JWT (`role: "admin"`, issuer `soha-batch-trace`) is set in the `soha_admin_session` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`). `middleware.ts` gates `/admin/:path*`; every server action, admin page and the QR route re-check the session. Failed logins are limited to 5 per IP per 15 minutes.
- **Create:** server action validates with `zod` (trimmed Batch ID, SKU, origin; `expiry_date > packing_date`) and the optional PDF (≤ 5 MB, `application/pdf` MIME, `%PDF-` magic bytes). A fresh unused slug is picked; the PDF, if chosen, is uploaded to `lab-reports/{slug}/{timestamp}.pdf` first, then the row is inserted with `lab_report_path`. If the insert fails, the uploaded object is removed again so a row never points at a missing file. A duplicate `batch_id` (Postgres `23505`) becomes "This Batch ID is already in use."
- **Slug:** 8 characters from a 29-character unambiguous alphabet (`23456789abcdefghjkmnpqrstuvwxyz`, no `0/1/l/o/i`), generated with `nanoid` and retried on collision. Never changes after creation, so printed QR codes stay valid.
- **Edit:** updates every field; slug is never written. A new PDF is uploaded under a fresh path and the old object is removed afterwards. `lab_report_path` is only touched when a replacement file is chosen.
- **Delete:** soft delete (`deleted_at`), so the public page and report link stop working immediately; the Storage object is kept (no restore UI — see limitations).
- **Public page:** server component only. Expiry is checked in IST (`Asia/Kolkata`): a batch is "Expired" when `expiry_date < today` in India, so the best-before date itself is still "Within date". Dates render like `12 Dec 2026`. The lab-report row is hidden when no report is attached. The signed URL is only created on click via `/api/report/[slug]`, never embedded in the page.
- **QR:** encodes exactly `${NEXT_PUBLIC_SITE_URL}/b/${slug}` — nothing else. PNG: 2000 × 2000 px, black `#000000` on white `#ffffff`, error correction M, 4-module quiet zone. SVG: same settings as vectors with explicit `width/height="2000"` and an XML declaration for print tools. Downloads require an admin session and are served `Cache-Control: private, no-store`.
- **Security headers** (`next.config.ts`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restricting camera/mic/geolocation, `poweredByHeader: false`. `htmlLimitedBots: /.*/` makes Next.js write page metadata into `<head>` for every client instead of streaming it to the end of `<body>`, so preview scrapers and no-JS clients see `description`, `robots`, Open Graph and canonical tags without executing JavaScript.

## 7. Ambiguities, decisions and limitations

- **Expiry boundary:** "Expired" starts the day *after* the best-before date, evaluated in IST.
- **Zero client JS on `/b/[slug]`:** the page has no client components, hooks or event handlers and renders completely with JavaScript disabled (verified). Next.js App Router still loads its framework runtime chunks (~103 kB First Load JS); removing those would mean leaving the App Router or patching Next's HTML.
- **Batch ID and QR filename:** downloads are named `SOHA-{batch_id}.png` / `.svg` literally. Demo IDs (`FMF-2026-014`, `GNO-2026-009`) deliberately do not start with `SOHA-`, otherwise a batch ID typed as `SOHA-…` would produce `SOHA-SOHA-….png`.
- **Rate limiting is per instance, in memory** (`lib/rate-limit.ts`, fixed window, 5 failures / 15 min). On serverless it is best-effort — a cold start or another region resets it. Upgrade to Upstash/DB-backed limiting if brute-force resistance matters.
- **Single shared admin password**, no user accounts or audit trail of who changed a batch.
- **Soft delete keeps the PDF** in the private bucket, and there is no restore UI or purge job. A duplicate Batch ID belonging to a soft-deleted batch still blocks reuse (the unique constraint is table-wide).
- **No CSP header** yet (the app is compatible with a strict one, but none is configured).
- **`NEXT_PUBLIC_SITE_URL` is baked in at build time**; changing it requires a redeploy and only affects newly downloaded QR codes.
- **Landing page** has no link to `/admin` on purpose; staff go directly to `/admin`.
- **OG image** is a static file (`public/og-image.png`), not generated per batch.
- **Not verified against a live Supabase project:** this environment had no Supabase credentials or Docker, so the real Storage upload / signed URL / insert-update-delete flow is covered by code review, `npm run check` and a full browser QA run against an in-memory mock of `lib/store.ts` (same function contracts). Run the checklist in section 4 against your project before going live.

## 8. Project layout

```
app/
  layout.tsx, globals.css, page.tsx, icon.svg, error.tsx, not-found.tsx
  b/[slug]/page.tsx, not-found.tsx, loading.tsx     public verification label
  api/qr/[slug]/route.ts                             admin-only QR PNG/SVG
  api/report/[slug]/route.ts                         public 302 -> signed PDF URL
  admin/login/                                       login page + action
  admin/(app)/                                       authed shell, list, new, detail, edit, actions
components/
  logo.tsx, toast.tsx, skeleton.tsx, admin/*
lib/
  store.ts        the only module that talks to Supabase
  batches.ts      data access + error mapping used by pages/actions
  auth.ts, session.ts, rate-limit.ts
  validation.ts, dates.ts, slug.ts, pdf.ts, qr.ts, config.ts, types.ts, supabase.ts, cn.ts
middleware.ts
supabase/migration.sql
scripts/
  seed.ts, demo-pdf.ts, self-check.ts
public/og-image.png
design-plans/, plans/                               audit reports and implementation plans
DESIGN.md
```

## 9. Self-checks

- `npm run check` — 20 checks covering slugs, IST dates/formatting, the expiry boundary, config and WhatsApp links, PDF validation, form validation, the login rate limiter, session-token signing/verification, and the demo lab-report PDF.
- `npm run build` — production compile and type-check.
- Lighthouse 13.9 mobile (production build, local `next start`, default simulated throttling) on `/b/fm2k7x9a`: **Performance 98, Accessibility 100, Best Practices 100** (FCP 0.8 s, LCP 0.8 s, TBT 160 ms, CLS 0). SEO shows 63 because the only failing audit is `is-crawlable` — the page deliberately sends `robots: noindex, nofollow`; meta description, canonical and robots formatting pass. These are lab numbers from a local server, not field data.
- Browser QA (production build against a temporary in-memory store mock): unauthorised redirect, wrong-password message, create with a PDF, duplicate Batch ID, invalid PDF, edit with toast, delete dialog + toast, 320/360/390/768/1280 px screenshot review, no horizontal overflow at 320/360 px, 44 px tap targets on the public page, footer clearing the fixed bar, reduced-motion computed styles, the public page with JavaScript disabled, and the QR/report API status codes and headers. Findings and fixes are recorded in `DESIGN.md` → "Review notes".
