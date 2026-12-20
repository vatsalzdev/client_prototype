# Remove duplicated content from the admin batch detail sheet

Written against: not a git repository (no commit available)
Status: Applied (see "Outcome")

## Evidence chain

- Surface: `/admin/batches/[id]`, "Batch details" sheet at 1280 px and 390 px.
- Problem: two repetitions inside one sheet.
  1. A `text-meta` sub-heading `Lab report` sits 12 px above a row whose title is also `Lab report`.
  2. A `Verification link` row shows the full public URL, while the adjacent "QR code" sheet already shows the same URL under `Public link` with the `Copy link` button.
- Design evidence: `DESIGN.md` brand voice — "Every word has to be useful to someone checking a pack"; `DESIGN.md` aesthetic direction — "The white label sheet holds the verified mark, the SKU name, the farm origin, the ruled batch facts table and the lab report row." The QR sheet owns the public link because it owns the copy/download actions.
- Owner: `app/admin/(app)/batches/[id]/page.tsx`.
- Scope and affected surfaces: detail page only. `publicUrl` stays defined because the QR sheet uses it.
- Uncertainty: none. Removing the `Lab report` heading leaves the attached state as icon disc + `Lab report` + `PDF document` + `View lab report`, and the empty state as the sentence "No lab report attached. Customers won't see a lab report section on the verification page." + `Add lab report`, both of which name the subject themselves.

## Design decision

Delete the `<h3>Lab report</h3>` sub-heading and the `Verification link` `<DetailRow>`. Keep the `Lab report` row title, because it is the label the public page uses; keep the full URL in the QR sheet, which is where staff copy it.

## Reuse

- Existing `DetailRow` rows and `border-t border-line` block separation in the detail sheet.
- Existing `Public link` + `CopyButton` block in the QR sheet (`app/admin/(app)/batches/[id]/page.tsx`).
- Public-page lab row naming (`app/b/[slug]/page.tsx`: `Lab report` / `PDF document` / `View lab report`).

## Changes

1. `app/admin/(app)/batches/[id]/page.tsx`
   - Change: remove `<DetailRow label="Verification link">…</DetailRow>`; remove `<h3 className="text-meta font-semibold text-ink">Lab report</h3>` and the `mt-3` / `mt-2` top margins that only existed below that heading (both blocks now use `flex flex-wrap items-center justify-between gap-3`).
   - Preserve: the `Added` row, the lab row's icon disc + title + `PDF document` + `View lab report` button, the empty-state sentence + `Add lab report` action, the QR sheet untouched.
   - Verify: detail sheet lists Batch ID, FPO farm origin, Packed on, Best before, Added, then the lab block without a second "Lab report" heading; the URL appears once, in the QR sheet.

## Scope

- Inherit: detail loading skeleton — row count stays approximate; acceptable for a skeleton.
- Verify: `/admin/batches/[id]` with and without a lab report, 390 px and 1280 px.
- Exclude: the public page, the edit form, the QR sheet, the `DetailRow` component itself.

## Validation

- Product: every line in the detail sheet carries unique information.
- Interface: 1280 px two-column layout and 390 px stacked layout; empty lab-report state still reads as a complete sentence with its action.
- System: no new components or tokens.
- Repository: `npm run build` → compiles; `npm run check` → passes; screenshots re-taken.

## Stop conditions

- Stop if the QR sheet ever stops showing the public URL (then the URL row becomes the only place to read it).

## Design documentation

- None; the change restores the documented sheet content instead of changing it.

## Outcome

Applied as specified. The sub-heading and the URL row are gone; the detail page was re-shot at 1280 px and 390 px, with and without a lab report.
