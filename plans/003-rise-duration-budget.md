# 003 — Bring the entrance rise inside the 150–250 ms budget

- **Status**: DONE
- **Commit**: unavailable (not a git repository)
- **Severity**: LOW
- **Category**: Easing & duration
- **Estimated scope**: 2 files (`app/globals.css`, `app/b/[slug]/page.tsx`), 6 small edits

## Problem

The brief asks for "subtle purposeful motion 150–250ms ease-out". The shared `.rise` entrance runs at 300 ms:

```css
/* app/globals.css:432 — before */
.rise {
  animation: rise-in 300ms var(--ease-out) both;
  animation-delay: var(--rise-delay, 0ms);
}
```

The public page also starts its 70 ms-stagger sequence with a 50 ms step (the documented band is 60–100 ms):

```tsx
/* app/b/[slug]/page.tsx — before */
<header className="rise …" style={{ "--rise-delay": "0ms" } …}>
<article className="sheet rise mt-6 …" style={{ "--rise-delay": "50ms" } …}>
<dl className="rise px-5 sm:px-7" style={{ "--rise-delay": "140ms" } …}>
<div className="rise border-t …" style={{ "--rise-delay": "220ms" } …}>
<footer className="rise mt-6" style={{ "--rise-delay": "280ms" } …}>
```

## Target

```css
/* app/globals.css — target */
.rise {
  animation: rise-in 250ms var(--ease-out) both;
  animation-delay: var(--rise-delay, 0ms);
}
```

Public page delays: `0ms` (header), `70ms` (sheet), `150ms` (facts), `220ms` (lab report), `280ms` (footer) — i.e. 70 / 80 / 70 / 60 ms steps. Landing delays stay 0 / 70 / 140 / 210 ms (already in band). The reduced-motion override stays a 200 ms `fade-in` with the delay reset to 0.

## Repo conventions to follow

- Curve token `--ease-out` in `app/globals.css`; keyframes `rise-in` (opacity 0 → 1, `translateY(10px)` → 0, `blur(3px)` → 0).
- Exemplar for in-band staggering: `app/page.tsx` uses 0 / 70 / 140 / 210 ms.

## Steps

1. `app/globals.css`: change `.rise` animation duration `300ms` → `250ms`.
2. `app/b/[slug]/page.tsx`: change the sheet delay `"50ms"` → `"70ms"`, the facts delay `"140ms"` → `"150ms"`; leave `"0ms"`, `"220ms"`, `"280ms"` untouched.

## Boundaries

- Do NOT change `rise-in` keyframes, the reduced-motion override, the landing page delays, or any other animation.
- Do NOT add entrance animation to admin pages.

## Verification

- **Mechanical**: `npm run build` → compiles; `npm run check` → 20 checks pass.
- **Feel check**: open `/b/fm2k7x9a` at 360 px with cache disabled and DevTools Animations at 10% playback:
  - Header appears first, sheet follows 70 ms later, facts 80 ms after the sheet, lab block 70 ms later, footer last at 280 ms.
  - The whole page settles by ~530 ms.
  - With `prefers-reduced-motion: reduce`, everything fades in over 200 ms with no movement and no stagger.
- **Done when**: `.rise` is `250ms` and the public page delays read 0 / 70 / 150 / 220 / 280 ms.

## Notes

Applied as specified. `DESIGN.md` (motion bullets) updated from 240–300 ms to 250 ms to match.
