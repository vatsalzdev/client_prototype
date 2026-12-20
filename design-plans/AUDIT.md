# Improve UI audit — Admin batch management + public verification label

Written against: not a git repository (no commit available)
Mode: read-only audit, followed by the user's explicit instruction to apply the fixes directly. Plans 001–003 under `design-plans/` were executed in the same pass.

## Design language

- Audited surface: `/admin/login`, `/admin`, `/admin/new`, `/admin/batches/[id]`, `/admin/batches/[id]/edit`; `/b/[slug]` (active, expired, no report), `/b/[slug]` not-found, `/`, `/admin` not-found. Evidence: rendered screenshots at 360 / 390 / 768 / 1280 px of the production build against the QA store.
- Design sources: `DESIGN.md` (accepted design brief, tokens, component list, brand voice); the user's binding instruction to apply `frontend-design` and `better-ui` (distinctive, restrained UI; no meta-middot decoration, no filler copy).
- Documented decisions:
  - Brand voice: "Plain, specific, quiet. Every word has to be useful to someone checking a pack." (`DESIGN.md`, Audience and job).
  - "Badge/chip clutter → one quiet verified mark; status is a dot + word (public) or a single compact pill per admin row." (`DESIGN.md`, Rejected defaults).
  - "Sentence case everywhere. No all-caps eyebrow labels above headings." (`DESIGN.md`, Typography).
  - Admin screens reuse the same world at higher density; no second design system (`DESIGN.md`, Aesthetic direction).
  - Form spec: "`Field` / `Input` / `FieldError` — label above input, helper text, inline error with icon and `aria-describedby`" (`DESIGN.md`, Component list).
- Governing owners and consumers: `app/globals.css` (all tokens and `.sheet`, `.btn*`, `.input`, `.icon-disc`, `.link` classes); `tailwind.config.ts` (token classes); `components/admin/*` (admin surfaces); `app/b/[slug]/page.tsx` + `app/b/[slug]/not-found.tsx` + `app/error.tsx` (public surface); `components/logo.tsx` (wordmark on every surface).
- Explicit exceptions: "ORGANICS" in the wordmark is uppercase by identity (brand wordmark, not an eyebrow). Metadata `<title>` separators (`%s · SOHA Organics`) are document titles, not interface copy inside the meta-row pattern.

## Findings

| # | Problem | Evidence | Proposed change | Scope | Confidence |
| --- | --- | --- | --- | --- | --- |
| 1 | After a duplicate Batch ID is rejected, the red "already in use" error and the form banner stay on screen even after staff type a different, unused Batch ID. The same field simultaneously shows a new value and an error saying that value is taken. | Rendered: `/admin/new` with `FMF-2026-014` → error; filling `LMT-2026-021` leaves `#batchId-error` and the alert banner unchanged until submit. Contract: direct contradiction inside one form state. Runtime: `components/admin/batch-form.tsx` `useState<BatchFormState>` is only replaced on submit; the Batch ID input is uncontrolled with `defaultValue`. Correction: `onChange` on the Batch ID input clears `fieldErrors.batchId` (and drops the banner when no other field error remains). | Clear the Batch ID error when the Batch ID value changes; keep other field errors. | `components/admin/batch-form.tsx` | High |
| 2 | The admin detail sheet repeats content it does not own: a small `Lab report` sub-heading sits directly above a row titled `Lab report`, and a `Verification link` row repeats the public URL that the QR sheet already shows with the Copy button. | Rendered: `/admin/batches/[id]` at 1280 px. Contract: `DESIGN.md` brand voice — "Every word has to be useful"; the QR sheet is the owner of the public link (it holds the Copy action). Runtime: `app/admin/(app)/batches/[id]/page.tsx` renders `<h3>Lab report</h3>` immediately above the `Lab report` row title and `<DetailRow label="Verification link">` above the QR sheet's `Public link` block. Correction: delete the `<h3>` and the `Verification link` row; the empty state sentence already names the lab report. | Remove the duplicate sub-heading and the duplicated URL row from the detail sheet. | `app/admin/(app)/batches/[id]/page.tsx` | High |
| 3 | Four interface strings use a middot (`·`) to chain metadata, the rejected template tic: landing eyebrow `SOHA Organics · Batch Trace`, login footer `SOHA Organics · Batch Trace`, mobile admin row `Packed … · Best before …`, upload meta `750 B · PDF ready to upload`. | Rendered: `/` at 360/1280 px; `/admin/login`; `/admin` at 390 px; `/admin/new` with a selected file. Contract: binding `frontend-design` skill brief rejects "A · B · C" meta-middot rows; `DESIGN.md` brand voice asks for plain, specific copy. Runtime: `app/page.tsx`, `app/admin/login/page.tsx`, `components/admin/batch-list.tsx`, `components/admin/upload-zone.tsx`. Correction: one plain replacement per string (eyebrow "Batch Trace"; footer "SOHA Organics, Noida"; "Packed X, best before Y"; "PDF, 750 B, ready to upload"). | Replace the four middot strings in place; keep metadata titles untouched. | 4 files named above | High |

Findings considered and dropped: helper text + error stacked on a field (allowed by the documented Field spec; both lines are useful), mobile header "Batches" nav + page title (standard breadcrumb-less nav, not a contradiction), toast floating over the desktop header's empty centre (no content covered), landing display heading wrapping to three lines (editorial intent, reads cleanly at 360 and 1280).

## Improve first

Finding 1 — it is the only state in which the interface actively says something untrue about what the user is looking at, and the fix is a few lines in one component.

## Plan index

| Plan | Finding | Status |
| --- | --- | --- |
| `001-clear-stale-batch-id-error.md` | 1 | Applied |
| `002-remove-duplicate-detail-content.md` | 2 | Applied |
| `003-replace-middot-meta-rows.md` | 3 | Applied |

Public-page self-review (the five visual weaknesses and their fixes) is recorded in `DESIGN.md`, section "Self-review and changes".
