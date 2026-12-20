# 004 — Paint the entrance from the first frame so it does not delay LCP

- **Status**: DONE
- **Commit**: unavailable (not a git repository)
- **Severity**: MEDIUM
- **Category**: Performance / LCP
- **Estimated scope**: 1 file (`app/globals.css`), keyframes only

## Problem

Lighthouse mobile (throttled, Moto G Power profile) on `/b/fm2k7x9a` scored Performance 94 with LCP 2.6 s. The LCP element was the farm-origin paragraph inside the label sheet, and the LCP breakdown showed **element render delay 684 ms** while TTFB was 28 ms.

Cause: `.rise` runs `rise-in` with `both` fill. The keyframes started at `opacity: 0` and the sheet carries `--rise-delay: 70ms`. Until the 70 ms delay plus the 250 ms animation had run, the paragraph was transparent, so it did not count as painted content and LCP landed at the end of the entrance.

```css
/* app/globals.css — before */
@keyframes rise-in {
  from { opacity: 0; transform: translateY(10px); filter: blur(3px); }
  to   { opacity: 1; transform: translateY(0);      filter: blur(0); }
}
```

## Target

Normal motion keeps the 250 ms upward settle and blur sharpening, but no longer starts from `opacity: 0` — the content is opaque and painted from the first frame, so first paint counts for LCP. `prefers-reduced-motion` still swaps `.rise` to the existing 200 ms `fade-in`, which is unchanged.

```css
/* app/globals.css — target */
/* No opacity fade here: the content is painted from the first frame, so the
   entrance never delays LCP. Reduced motion swaps this for a pure fade. */
@keyframes rise-in {
  from { transform: translateY(10px); filter: blur(3px); }
  to   { transform: translateY(0);      filter: blur(0); }
}
```

## Repo conventions to follow

- All entrances use the shared `rise-in` keyframes through `.rise` (`app/globals.css`), with per-element `--rise-delay`.
- Motion only animates `transform`, `opacity` and `filter`; curve token `--ease-out`.
- Reduced motion keeps an opacity fade (`.rise { animation-name: fade-in; animation-duration: 200ms; animation-delay: 0ms; }`).

## Steps

1. `app/globals.css`: remove the two `opacity` declarations from `@keyframes rise-in`.
2. Leave `.rise`, `--rise-delay` values, `fade-in`, the reduced-motion block, toast and dialog rules untouched.

## Boundaries

- Do NOT remove `.rise` from any element, change durations/delays, or alter the reduced-motion fade.
- Do NOT touch toast or dialog keyframes (both still use `opacity` intentionally; they are not LCP content).
- Do NOT add dependencies.

## Verification

- **Mechanical**: `npm run build` → compiles; `npm run check` → 20 checks pass.
- **Lighthouse mobile** (production build, `http://localhost:3000/b/fm2k7x9a`): Performance 94 → **98**; LCP 2.6 s → **0.8 s**; LCP element render delay 684 ms → **379 ms**; TBT 180 ms → 160 ms; CLS 0; Accessibility 100, Best Practices 100.
- **Feel check**: with cache disabled at 360 px the header, sheet, facts, lab row and footer still settle upward in sequence (0 / 70 / 150 / 220 / 280 ms) without a fade-out flash on first paint.
- **Reduced motion**: `.rise` still computes to `fade-in` 200 ms with 0 s delay (no movement).
- **Done when**: `rise-in` no longer declares `opacity`, and the Lighthouse numbers above hold.

## Notes

Applied as specified. The companion change that uncovered the full LCP gain was metadata placement (`htmlLimitedBots: /.*/` in `next.config.ts`, so `<head>` metadata is emitted for every client instead of being streamed to the end of `<body>`); it does not change motion. Both are documented in `DESIGN.md` → "Review notes".
