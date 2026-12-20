# Replace middot-chained metadata with plain copy

Written against: not a git repository (no commit available)
Status: Applied (see "Outcome")

## Evidence chain

- Surface and problem (all rendered in the QA screenshots):
  1. `/` landing eyebrow: `SOHA Organics · Batch Trace` (`app/page.tsx`).
  2. `/admin/login` footer: `SOHA Organics · Batch Trace` (`app/admin/login/page.tsx`).
  3. `/admin` mobile row meta: `Packed 1 Dec 2026 · Best before 19 May 2027` (`components/admin/batch-list.tsx`).
  4. `/admin/new` selected-file meta: `750 B · PDF ready to upload` (`components/admin/upload-zone.tsx`).
- Design evidence: the user's binding brief requires `frontend-design`, which rejects "A · B · C" middot meta decoration; `DESIGN.md` brand voice — "Plain, specific, quiet. 'Packed on 12 Dec 2026.'"
- Owner: the four files above, one string each.
- Scope and affected surfaces: UI copy only. Document metadata (`app/layout.tsx`, `app/admin/layout.tsx`, `app/b/[slug]/page.tsx` Open Graph / Twitter titles) also uses `·` but is not interface meta rows and stays as is.
- Uncertainty: none; each replacement is a single plain phrasing.

## Design decision

Remove the middot separator from each interface string and let ordinary punctuation (or a shorter phrase) carry it:
1. Landing eyebrow → `Batch Trace` (the wordmark already says SOHA Organics two lines above).
2. Login footer → `SOHA Organics, Noida`.
3. Mobile admin row → `Packed 1 Dec 2026, best before 19 May 2027`.
4. Upload meta → `PDF, 750 B, ready to upload`.

## Reuse

- Existing string slots and class names; no layout change.
- Exemplars: `app/b/[slug]/not-found.tsx` footer ("Sourced from Farmer Producer Organizations. Packed in Noida.") and `app/admin/(app)/batches/[id]/page.tsx` ("PDF document") for the plain style.

## Changes

1. `app/page.tsx` — Change: eyebrow text `SOHA Organics · Batch Trace` → `Batch Trace`. Preserve: class, delay, colour. Verify: landing at 360 and 1280 px.
2. `app/admin/login/page.tsx` — Change: footer `SOHA Organics · Batch Trace` → `SOHA Organics, Noida`. Preserve: position. Verify: login at 360 and 1280 px.
3. `components/admin/batch-list.tsx` — Change: mobile row meta to `Packed {row.packingDate}, best before {row.expiryDate}`. Preserve: `tnum`, truncation, chip below. Verify: `/admin` at 390 px.
4. `components/admin/upload-zone.tsx` — Change: selected-file caption to `PDF, {formatFileSize(file.size)}, ready to upload`. Preserve: truncation on the file name, Remove button. Verify: `/admin/new` with a PDF selected.

## Scope

- Inherit: none (no shared component).
- Verify: grep for `·` in `app/`, `components/`, `lib/` returns no interface strings.
- Exclude: metadata titles and Open Graph titles.

## Validation

- Product: copy reads as plain sentences, with no decorative separators.
- Interface: 360 / 390 / 1280 px screenshots of landing, login, admin list, new batch with file.
- System: no tokens or components touched.
- Repository: `npm run build` → compiles; `npm run check` → passes; grep check above.

## Stop conditions

- Stop if a replacement overflows its slot at 360 px (none did in the QA pass).

## Design documentation

- None.

## Outcome

Applied in all four files; grep for `·` in `app/`, `components/`, `lib/` now only matches metadata titles. Re-checked on the regenerated landing, login, admin list and upload screenshots.
