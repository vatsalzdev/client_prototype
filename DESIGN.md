# SOHA Batch Trace — Design Brief

## The brief in one line

A calm, honest, premium-organic traceability app for SOHA Organics: staff register batches, a QR code is generated per batch, and a shopper who scans a pack gets a fast, trustworthy verification label on their phone.

## Audience and job

- **Primary — the shopper at `/b/[slug]`.** Standing in a kitchen or a store aisle, one hand on the pack, one hand on a phone at 360px. They are mildly skeptical of "organic" claims and want three answers in under ten seconds: is this a real SOHA batch, where did it come from, and is it still good? Then they want to reorder. They do not want a marketing site.
- **Secondary — SOHA staff in the admin.** At a desk, repeating the same task several times a day: register a batch with a lab report, hand over its QR code, fix a typo, retire a batch. They need density, clear labels, and honest error messages, not delight.
- **Brand voice.** Plain, specific, quiet. "Packed on 12 Dec 2026." Not "Freshness, reimagined." Every word has to be useful to someone checking a pack.

## Aesthetic direction: "The pack label on stone paper"

SOHA's brand background is a warm stone-paper beige (`#eae7e2`). The core visual idea is a **single white printed label resting on that paper**. It is the back label of a well-made food pack, translated to a screen:

- The white label sheet holds the verified mark, the SKU name, the farm origin, the ruled batch facts table and the lab report row. There are no cards inside it — only thin hairlines and whitespace.
- The **FPO farm origin is the signature element**. It sits directly under the SKU name, set in the display serif at h2 size, because the farmer collective is the proof behind the word "organic". On the admin detail page the same treatment carries through.
- The **facts are a label table**, not boxed tiles: left-aligned label, right-aligned value, 1px low-contrast dividers, tabular numerals for dates and IDs.
- **Trust is shown quietly**: a small check in a sage disc plus "Verified batch"; no seals, ribbons, shields-with-lightning or "100% VERIFIED" stamps.
- Admin screens reuse the same world at higher density: white sheets on the same stone-paper desk, same type, same green, no second design system.

This is deliberately not: a SaaS landing template, a white page of identical rounded cards with the same drop shadow, a green-gradient "eco" hero, or a dashboard with colored stat tiles.

**Domain:** FPO collectives, batch codes, pack labels, lab certificates, QR scanning, grain and flour, Noida packing.

**Color world:** stone-paper beige, leaf green, pale sage wash, ink green-black, label white, stamp red.

**Rejected defaults:**
1. Inter on white cards → Fraunces + Karla on a white label sheet over `--bg`.
2. Green/purple gradient hero → flat ink and leaf-green type; color only signals status and action.
3. Badge/chip clutter → one quiet verified mark; status is a dot + word (public) or a single compact pill per admin row.

## Typography

| Role | Family | Notes |
| --- | --- | --- |
| Display (SKU H1, farm origin, page headings, wordmark) | **Fraunces** (variable, `opsz` / `SOFT` / `WONK`) | Warm, crafted serif with soft terminals. Slightly tightened tracking at large sizes. Loaded via `next/font/google`, `display: swap`. |
| UI and body (labels, values, buttons, inputs, admin tables) | **Karla** (variable) | Humanist grotesque, a little quirky, very legible at 13–15px. Not Inter. |

Weights: Fraunces 500–600; Karla 400–700. No third family, no mono font for data (dates use `font-variant-numeric: tabular-nums`).

**Type scale** (1.25 ratio for UI, a jump for display):

| Token | Size / line-height | Use |
| --- | --- | --- |
| `display` | 40px (mobile 34px) / 1.04, -0.02em | Landing headline |
| `h1` | 34px mobile → 38px desktop / 1.08, -0.015em | Public SKU name |
| `h2` | 22px / 1.22, -0.01em | FPO origin, admin page titles |
| `h3` | 18px / 1.3 | Section titles |
| `body` | 16px / 1.55 | Landing copy |
| `ui` | 14px / 1.45 | Buttons, inputs, admin table values |
| `meta` | 13px / 1.4 | Helper text, datetime labels, captions |
| `label` | 12px / 1.3, 600 | Field labels, fact labels |

Sentence case everywhere. No all-caps eyebrow labels above headings.

## Color tokens (single source: `tailwind.config.ts` + CSS variables in `app/globals.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#eae7e2` | Stone-paper page background, `theme-color` |
| `--surface` | `#ffffff` | Label sheet, admin sheets, sticky bar, dialog |
| `--ink` | `#1f2a24` | Primary text |
| `--muted` | `#6b7568` | Secondary text **on `--surface` only** (4.8:1 on white) |
| `--muted-on-bg` | `#586257` | Secondary text on `--bg` (5.1:1; `#6b7568` is only 3.9:1 on beige, so card text uses `--muted` and page-level text uses this) |
| `--brand` | `#2f5d3a` | Primary action, verified mark, links, focus ring |
| `--brand-hover` | `#264c2f` | Primary hover / active |
| `--brand-soft` | `#e3ede5` | Icon discs, within-date status background |
| `--danger` | `#b3261e` | Expired status, destructive action, error text |
| `--danger-soft` | `#f7e6e4` | Error banners, expired status background |
| `--line` | `rgba(31,42,36,0.10)` | Hairline dividers, sheet edges |
| `--line-strong` | `rgba(31,42,36,0.22)` | Secondary button borders |
| `--line-input` | `#858e83` | Form input borders (3.4:1 on white, meets 3:1 non-text contrast) |

Contrast: ink on bg 12.6:1, ink on surface 14.7:1, brand on surface 7.5:1, white on brand 7.5:1, danger on surface 6.5:1, muted on surface 4.8:1, muted-on-bg on bg 5.1:1.

## Spacing, radius, depth, motion

- **Spacing:** 4px base; use 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Public page breathes at 20–32px between groups; admin uses 8–16px inside groups and 24px between them.
- **Radius scale:** controls 10px, sheets 20px, dialog 16px, status pills full. Never nested equal radii without offsetting by padding.
- **Depth:** hairlines and tonal shift first. One shadow token `--shadow-raised` (`0 1px 2px rgba(31,42,36,.04), 0 12px 32px -16px rgba(31,42,36,.18)`) used only on the label sheet, dialogs, toasts and the sticky bar. No shadows on ordinary controls.
- **Motion tokens:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`; press 150ms scale 0.96 and active colour (disabled excluded); hover color 150ms; entrances 250ms 10px rise + 3px blur settle with 60–100ms stagger on the public page (opaque from the first frame, so the entrance never delays LCP); dialog 220ms in / 150ms out; toast 240ms in / 150ms out; exits 150ms. Only `opacity`, `transform`, `scale`, `filter` animate. Everything movement-based is gated behind `prefers-reduced-motion` (including the button press scale and the entrance rise, which becomes a 200ms fade); reduced motion keeps colour and opacity feedback.
- **Hover** exists only inside `@media (hover: hover)` via the shared button/row classes.

## Component list

Public:
- `Logo` — text-based wordmark placeholder ("SOHA" in Fraunces + "Organics" in Karla), one component used on every surface.
- `VerifiedMark` — Check icon in a sage disc + "Verified batch".
- `FactRow` — label/value row with hairline divider; right-aligned tabular value; optional trailing status.
- `StatusText` — dot + "Within date" / "Expired".
- `LabReportRow` — document row (FileText tile, title, "PDF", "View lab report" action, caption), whole row is one link opening in a new tab.
- `ReorderBar` — fixed bottom bar, safe-area padding, primary "Reorder on WhatsApp" + secondary "Order on website".
- `UnverifiedState` — calm 404 content with WhatsApp contact link.

Admin:
- `AdminHeader` — Logo, "Batch Trace" label, Batches link, Logout (server action form).
- `Button` — shared token-driven button classes for primary/secondary/danger/ghost, 44px min height, icon slots, 0.96 press.
- `Field` / `Input` / `FieldError` — label above input, helper text, inline error with icon and `aria-describedby`.
- `UploadZone` — keyboard + drag-and-drop PDF drop zone, selected file name/size, replace/remove.
- `BatchForm` — shared create/edit form (client), posts to a server action, inline field errors, form-level error banner, pending button state.
- `BatchSearch` — client search box with instant filter over batch ID and SKU, designed empty and no-match states.
- `StatusChip` — compact pill for admin lists (dot + word).
- `CopyButton` — copies the public verification URL, cross-fades Copy → Check with a live-region announcement.
- `Toast` — single polite toast after create / edit / delete, auto-dismiss, slides from top.
- `DeleteBatchDialog` — native `<dialog>` confirm for soft delete.
- `Skeleton` rows — admin list and detail loading states (pulse gated by motion-safe).

## Screen priorities

1. `/b/[slug]` — most design effort. 360px first, 480px max column, server-rendered, no client components or event handlers (verified with JavaScript disabled; the Next.js App Router runtime still loads, see Review notes).
2. `/admin/login` — calm single-field gate on stone paper.
3. `/admin` list + `/admin/new` + `/admin/batches/[id]` (+ edit) — denser desktop sheets.
4. `/` landing — minimal branded page, one shop link, no admin links.

- **Exceptions to "sentence case everywhere":** the wordmark's small "ORGANICS" is uppercase by identity (placeholders in `components/logo.tsx`).
- **Copy rule (from the required frontend-design pass):** no "A · B · C" middot meta rows in interface copy; middots survive only in document `<title>` / Open Graph titles.

## Review notes

Passes run after the first working build of every screen: `frontend-design` + `interface-design` before the UI was written, then `improve-ui` + `better-ui` on the rendered screens and `improve-animations` on all motion. The audit reports and the plans written from them live in `design-plans/` (`AUDIT.md`, plans 001–003) and `plans/` (`README.md`, plans 001–004); every accepted fix listed there was applied to the source.

### Self-review and changes — public verification page at 360px and 768px

Inspected as rendered screenshots of the production build at 360×800 (2× DPR) and 768×1024, across the demo batch with a lab report, the expired batch, a batch with a 63-character FPO name and the not-found state.

**Five weaknesses found, and what changed:**

1. **Long FPO names swallowed the label.** At 360px the origin set at h2 (22px) wrapped a 63-character name to four lines and pushed the facts table below the fold. Changed to 20px / 1.35 on phones with the h2 size from 640px up; names up to ~65 characters now hold to three lines (`app/b/[slug]/page.tsx`).
2. **The bottom bar read as two competing primary buttons and ate the screen.** "Order on website" carried a bordered secondary style and the bar totalled ~156px of an 800px viewport. The second action is now a ghost text button (brand colour, still 44px tall) with a tighter 6px gap; the bar is ~117px and the reserved content padding matches, so the footer still clears it at full scroll.
3. **The lab-report caption was orphaned under the icon.** "Independently tested for quality and safety." sat flush left under the 40px icon disc instead of aligning with the "Lab report" title column. It now indents 52px (disc + gap) with balanced wrapping, and the row's right-hand action stays on one line at 320px.
4. **The left spine broke.** Logo, tagline, footer and the quiet-page states were nudged in by an extra 4px (`px-1`) relative to the sheet edge, so nothing lined up on the left at 360px or 768px. Removed across the public page, loading, not-found and error states: wordmark, sheet, facts and footer now share one edge (16px at 360px, 24px from 640px).
5. **The quiet states mixed action levels.** The not-found sheet paired a full-width WhatsApp button with a small underlined website link, and the global error sheet paired a full-width "Try again" with an underlined WhatsApp link; the secondary actions read as afterthoughts and had no 44px-tall hit area. Both sheets now use the same stack as the reorder bar — full-width primary plus a full-width ghost button for the secondary action (`app/b/[slug]/not-found.tsx`, `app/error.tsx`).

### improve-ui + better-ui outcome

- `improve-ui` audit (`design-plans/AUDIT.md`) kept 3 findings and dropped the rest as intentional: a stale "already in use" error that stayed under a corrected Batch ID (fixed in `components/admin/batch-form.tsx`), duplicated `Lab report` heading and `Verification link` row on the admin detail sheet (removed), and four middot-chained interface strings (replaced with plain copy). Plans: `design-plans/001`–`003`.
- `better-ui` polish pass on the shared primitives: one press scale (0.96) and 10px control radius across buttons and inputs; the upload zone, lab-report row and admin rows share the same 150ms hover/active treatment (rows get a colour-only press so touch still gets feedback); icon-only buttons keep 40px hit areas inside padded rows; `::selection`, tap-highlight suppression and 2px offset focus rings are defined once in `app/globals.css`; the wordmark's two lines are baseline-aligned with one shared component on every surface.

### improve-animations outcome

Plans in `plans/` (all done):

1. The toast now enters and exits through CSS transitions on `data-open` instead of keyframes, so dismissing it mid-entrance reverses from where it is rather than jumping.
2. Button press colour is applied for every pointer type (ungated `:active`), and the press scale is switched off under `prefers-reduced-motion` so reduced-motion users keep feedback without movement.
3. The entrance rise dropped from 300ms to 250ms and the public page stagger became 0 / 70 / 150 / 220 / 280ms (70–80ms steps).
4. The entrance no longer starts from `opacity: 0` in normal motion (it only rises 10px and sharpens from a 3px blur), because the transparent first frame delayed the LCP element to 2.6s. With this change the mobile Lighthouse LCP is 0.8s and Performance went from 94 to 98. Reduced motion still uses the 200ms opacity fade.

Checked in the QA browser: normal press gives `matrix(0.96, …)`, reduced-motion press gives `none`; reduced-motion public entrance is a 200ms `fade-in` with no delay.

### Accessibility and QA evidence

- **No horizontal overflow** at 320px and 360px on the public page (`scrollWidth === innerWidth`); every link and button measures at least 44px tall on the public page.
- **Works without JavaScript**: with JS disabled the public page still renders the SKU, origin, facts, status, lab-report link and both order actions.
- **Fixed bar clearance**: at full scroll, footer bottom is 644px against bar top 683px at 360×800, with-lab-report and expired states both.
- **Contrast**: all documented pairs meet WCAG AA (see Color tokens); focus rings use `--focus` at 2px with 2px offset, error rings switch to `--danger`.
- **API checks**: unauthenticated QR → 401; bad format → 400; authenticated PNG is 2000×2000 named `SOHA-{batch_id}.png`; SVG declares XML, `width/height 2000`, `viewBox="0 0 37 37"`; report route → 302 with `no-store`, 404 when no PDF or unknown slug; public HTML never contains the storage path and carries `robots: noindex`.
- **Lighthouse 13.9 mobile** (production build, local `next start`, default simulated throttling) on `/b/fm2k7x9a`: **Performance 98, Accessibility 100, Best Practices 100**; FCP 0.8s, LCP 0.8s, TBT 160ms, CLS 0, Speed Index 1.1s. SEO reports 63: the only failing audit is `is-crawlable`, which is the required `noindex, nofollow` meta — the description, canonical and robots audits otherwise pass.
- **Metadata is always in `<head>`**: `htmlLimitedBots: /.*/` in `next.config.ts` turns off streaming metadata for non-bot user agents too, so link-preview scrapers, no-JS clients and Lighthouse all see `description`, `robots`, `og:*` and `canonical` in the document head. Before this, browser responses streamed those tags to the end of `<body>` and relied on React to hoist them.

### Known exceptions and limitations

- **"Zero client JS" on `/b/[slug]`**: the page has no client components, hooks or event handlers and works with JavaScript disabled, but Next.js App Router still serves its framework runtime chunks (~103 kB First Load JS) for the root layout, error/not-found boundaries and prefetching. Removing that would mean giving up the App Router or patching Next's emitted HTML, which this MVP does not do.
- **Middots remain in document titles** (`%s · SOHA Organics`) and the OG/Twitter image alt. They are metadata, not interface meta rows.
- **Demo and seed batch IDs** no longer carry a `SOHA-` prefix (`FMF-2026-014`, `GNO-2026-009`) so the download filename `SOHA-{batch_id}.png` reads once, not twice.
- **`public/og-image.png`** (1200×630) was rendered once from the brand fonts and tokens; re-render or replace it if the brand colours or wordmark change.
