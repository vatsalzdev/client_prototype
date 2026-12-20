# 002 — Gate button press scale under reduced motion and keep colour feedback

- **Status**: DONE
- **Commit**: unavailable (not a git repository)
- **Severity**: MEDIUM
- **Category**: Accessibility / cohesion
- **Estimated scope**: 1 file (`app/globals.css`), ~30 lines

## Problem

`DESIGN.md` (Spacing, radius, depth, motion) says: "Everything movement-based is gated behind `prefers-reduced-motion`; reduced motion keeps an opacity fade." The press scale on every button still moves under reduced motion:

```css
/* app/globals.css:98 — before */
.btn:not(:disabled):active {
  transform: scale(0.96);
}
```

Simply removing the scale under reduced motion would leave reduced-motion users and touch users with no press feedback at all, because the darker active colours only exist inside `@media (hover: hover)` (lines 156–187 before), which phones and reduced-motion setups never match on touch.

## Target

Active colours apply for every pointer type (ungated), and the press scale is the only thing reduced motion removes.

```css
/* app/globals.css — add after the variant blocks, before @media (hover: hover) */
/* Color feedback on press for every pointer type, including when reduced
   motion removes the press scale below. */
.btn-primary:active {
  background: var(--brand-hover);
}

.btn-secondary:active {
  border-color: rgba(31, 42, 36, 0.38);
  background: var(--surface-subtle);
}

.btn-ghost:active {
  background: rgba(31, 42, 36, 0.06);
}

.btn-danger:active {
  background: var(--danger-hover);
}

.btn-danger-outline:active {
  border-color: rgba(179, 38, 30, 0.5);
  background: var(--danger-soft);
}
```

```css
/* inside @media (prefers-reduced-motion: reduce) */
.btn:not(:disabled):active {
  transform: none;
}
```

## Repo conventions to follow

- Colours are the existing values from the hover block (`--brand-hover`, `--surface-subtle`, `--danger-hover`, `--danger-soft`, the `rgba(31, 42, 36, 0.06)` ghost tint) — no new tokens.
- Existing reduced-motion block at the bottom of `app/globals.css` (`@media (prefers-reduced-motion: reduce)`) already neutralises movement for `.rise`, `.toast`, and the dialog; add the button rule at its top.
- `.btn:not(:disabled):active { transform: scale(0.96); }` stays for normal motion; press lasts 150 ms via the existing `.btn` transition.

## Steps

1. Add the five `:active` colour rules after `.btn-danger-outline` and before the `@media (hover: hover)` block.
2. Add `.btn:not(:disabled):active { transform: none; }` as the first rule inside `@media (prefers-reduced-motion: reduce)`.

## Boundaries

- Do NOT change the 0.96 press scale, the 150 ms duration, or the hover block.
- Do NOT add active styles for `.back-link`, `.row-hover`, `.lab-row`, or `.link` — they already have hover/active colour feedback.
- Do NOT add dependencies.

## Verification

- **Mechanical**: `npm run build` → compiles; `npm run check` → 20 checks pass.
- **Feel check**:
  - Normal motion, touch emulation: press "Reorder on WhatsApp" (link styled as `.btn-primary`) → background darkens to `#264c2f` and the button scales to 0.96 while held.
  - Normal motion, mouse: press "Sign in", "New batch", "Copy link", "Delete" → each darkens; disabled buttons do not react.
  - Rendering → emulate `prefers-reduced-motion: reduce`: hold mouse down on "New batch" → colour still darkens, computed `transform` is `none` (no scale).
  - Confirm `getComputedStyle` transform on a pressed button is `none` under reduced motion and a `matrix(0.96, …)` under no-preference.
- **Done when**: the five colour rules exist outside the hover media query, and the reduced-motion block contains the `transform: none` rule.

## Notes

Applied as specified; checked in the QA browser via computed styles.
