# Design plans

Audit reports and implementation plans from the required `improve-ui` pass over the rendered first version of every screen.

- `AUDIT.md` — the audit report (design language, surviving findings, "improve first").
- One plan per selected finding, written with the `improve-ui` plan template.

| Plan | Title | Finding | Status |
| --- | --- | --- | --- |
| 001 | Clear the stale Batch ID error as soon as the field is edited | Form says a new, unused Batch ID is "already in use" until resubmit | Applied |
| 002 | Remove duplicated content from the admin batch detail sheet | `Lab report` heading + row repeat; public URL shown twice | Applied |
| 003 | Replace middot-chained metadata with plain copy | Four interface strings used `·` meta separators | Applied |

Recommended order: 001 → 002 → 003 (independent; no dependencies).

The five public-page visual weaknesses found in the 360 px / 768 px self-review were tracked separately and are recorded in `DESIGN.md` → "Self-review and changes".
