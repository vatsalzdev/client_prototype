# Animation audit and plans

Written against: not a git repository (no commit available)
Scope: the whole app (public verification page, landing, login, admin surfaces). Rendered evidence: production-build screenshots at 360 / 390 / 768 / 1280 px.

## Recon

- **Stack**: Next.js 15.5 App Router, React 19, Tailwind 3.4, lucide-react icons. No motion library — plain CSS in `app/globals.css` plus Tailwind utility classes.
- **Where motion lives**: `app/globals.css` (tokens `--ease-out`, `--rise-delay`; keyframes `rise-in`, `fade-in`, `fade-out`, `dialog-in`, `dialog-out`; classes `.rise`, `.toast`, `.btn*`, `.dialog*`, `.row-hover`, `.lab-row`, `.link`, `.upload-zone`, `.input`), Tailwind `motion-safe:animate-spin` / `motion-safe:animate-pulse`, and JS timers in `components/toast.tsx` and `components/admin/delete-batch-button.tsx`.
- **Conventions**: one shared curve token `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`; durations 120–250 ms for UI, dialog 220/150 ms, toast 240/150 ms; press scale 0.96 at 150 ms; entrances are opacity + translateY (8–12 px) + 3 px blur; every hover effect sits inside `@media (hover: hover)`; movement is dropped under `prefers-reduced-motion` while opacity remains.
- **Personality**: crisp, quiet, label-like. Nothing bouncy; motion only confirms state or explains an entrance.
- **Frequency map**:
  - 100+/day: none (admin batch management is several times a day, not keyboard-shortcut-driven).
  - Tens/day: row hover, button hover/press, input focus, link underline (all ≤150 ms transitions, no keyframes — correct).
  - Occasional: login submit spinner, form pending button, search filter (instant, no animation — correct), copy-to-clipboard glyph swap (200 ms crossfade), detail page load.
  - Rare: public page entrance (once per pack scan), toast (after create/edit/delete), delete dialog (confirm), skeletons on slow loads.

## Findings

Ordered by leverage (impact ÷ effort). Every row was checked against the file after the first working build.

| # | Severity | Category | Location | Finding | Fix summary |
| --- | --- | --- | --- | --- | --- |
| 1 | MEDIUM | Interruptibility | `components/toast.tsx`, `app/globals.css` `.toast-enter` / `.toast-exit` (keyframes `toast-in`, `toast-out`) | The toast enters and exits with keyframes. Clicking Dismiss during the 240 ms entrance swaps to the exit animation, which restarts from keyframe 0 (opacity 1, `translateY(0)`) — the toast jumps before leaving. Keyframes also make any future stacked or replaced toast restart from zero. | Drive enter/exit with CSS transitions on `data-open` (240 ms in, 150 ms out) via a double `requestAnimationFrame`; delete the two keyframes. |
| 2 | MEDIUM | Accessibility / cohesion | `app/globals.css` `.btn:not(:disabled):active { transform: scale(0.96); }` (line 98) and `.btn` variants | `DESIGN.md` says "Everything movement-based is gated behind `prefers-reduced-motion`; reduced motion keeps an opacity fade", but the press scale on every button still runs under reduced motion. Dropping it alone would remove all press feedback on touch, because the active colour only existed inside the `@media (hover: hover)` block. | Add ungated `:active` colour rules for every `.btn-*` variant, then neutralise the press `transform` inside the reduced-motion block. |
| 3 | LOW | Easing & duration | `app/globals.css` `.rise { animation: rise-in 300ms … }` (line 432); public page delays in `app/b/[slug]/page.tsx` | The entrance rise runs 300 ms, outside the user's 150–250 ms motion budget (and the first public-page stagger step is 50 ms, below the 60–100 ms band in `DESIGN.md`). | Set `.rise` to 250 ms; change the public-page delays from 0/50/140/220/280 to 0/70/150/220/280 ms. |

### Missed opportunities (additive, not planned)

- Admin detail sheets have no entrance, although `DESIGN.md` lists "admin detail" among the rise surfaces. Staff open this a few times a day; keeping it instant is defensible, so this is left as-is.
- The Copy → Check glyph swap is a 200 ms opacity crossfade that briefly shows both glyphs. At 16 px the overlap is not perceptible in the screenshots; a `blur(2px)` mask would be polish without a felt problem.
- Search results swap instantly while typing. This is high-frequency, keyboard-driven filtering and should stay instant.

### Cleared categories

- **Purpose & frequency**: every animated surface answers a purpose; no animation on typing/filtering; hover motion is gated behind `@media (hover: hover)`.
- **Physicality & origin**: no `scale(0)`; dialog enters at 0.97 centered (modals are exempt from trigger origin); toast enters from the top edge where it lives; buttons use a 0.96 press scale.
- **Performance**: no `transition: all`; only `opacity`, `transform`, `filter` animate; entrance blur is 3 px (well under 20 px); no parent-variable-driven child transforms; no rAF loops.
- **Reduced motion**: `rise`, toast, dialog, and skeletons all keep an opacity fade or static state without movement. (Exception before plan 002: the button press scale.)

## Plans

| Plan | Title | Severity | Status |
| --- | --- | --- | --- |
| `001-toast-transitions.md` | Drive the toast with transitions instead of keyframes | MEDIUM | Done |
| `002-reduced-motion-press-feedback.md` | Gate button press scale under reduced motion and keep colour feedback | MEDIUM | Done |
| `003-rise-duration-budget.md` | Bring the entrance rise inside the 150–250 ms budget | LOW | Done |
| `004-paint-first-rise-for-lcp.md` | Paint the entrance from the first frame so it does not delay LCP | MEDIUM | Done |

Execution order: 001, 002, 003, 004 — independent files/sections except 002, 003 and 004, which all touch `app/globals.css` (disjoint rules). Plan 004 was added after the Lighthouse mobile pass showed the `opacity: 0` start of `rise-in` pushing LCP to 2.6 s (Performance 94 → 98 after the fix).
