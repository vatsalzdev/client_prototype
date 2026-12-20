# 001 — Drive the toast with transitions instead of keyframes

- **Status**: DONE
- **Commit**: unavailable (not a git repository)
- **Severity**: MEDIUM
- **Category**: Interruptibility
- **Estimated scope**: 2 files (`components/toast.tsx`, `app/globals.css`), ~30 lines

## Problem

The toast entered and exited with keyframes. Clicking Dismiss while the entrance was still running switched the class to `.toast-exit`; the exit keyframes start at `opacity: 1; transform: translateY(0) scale(1)`, so the toast jumped to its rest position before leaving. Keyframe-driven toasts also restart from zero on any future re-trigger.

`components/toast.tsx` (before):

```tsx
const [phase, setPhase] = useState<"enter" | "exit" | "gone">("enter");
// phase "enter" → class "toast-enter"; phase "exit" → class "toast-exit"; after EXIT_MS → "gone"
```

`app/globals.css` (before):

```css
@keyframes toast-in {
  from { opacity: 0; transform: translateY(-10px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes toast-out {
  from { opacity: 1; transform: translateY(0) scale(1); }
  to { opacity: 0; transform: translateY(-8px) scale(0.98); }
}
.toast-enter { animation: toast-in 240ms var(--ease-out) both; }
.toast-exit { animation: toast-out 150ms var(--ease-out) forwards; }
```

## Target

One boolean `open` state drives a data attribute; CSS transitions interpolate from whatever the element's current computed state is, so dismissal mid-enter reverses from the current position. The after-change style selects the duration: 240 ms on the way in, 150 ms on the way out.

```tsx
// components/toast.tsx — state, after change
const [open, setOpen] = useState(false);
const [gone, setGone] = useState(false);

// two frames so the closed state is painted before it can transition open
useEffect(() => {
  let inner = 0;
  const outer = requestAnimationFrame(() => {
    inner = requestAnimationFrame(() => setOpen(true));
  });
  return () => {
    cancelAnimationFrame(outer);
    cancelAnimationFrame(inner);
  };
}, []);

useEffect(() => {
  if (open) {
    const timer = window.setTimeout(() => setOpen(false), VISIBLE_MS); // 4200
    return () => window.clearTimeout(timer);
  }
  const timer = window.setTimeout(() => setGone(true), EXIT_MS); // 160
  return () => window.clearTimeout(timer);
}, [open]);
```

```tsx
// toast element — after change
<div role="status" aria-live="polite" data-open={open ? "true" : "false"}
     className="toast pointer-events-auto flex max-w-full items-center gap-2.5 rounded-control border border-line bg-surface py-1.5 pl-2 pr-1 shadow-raised">
```

```css
/* app/globals.css — target */
.rise {
  animation: rise-in 250ms var(--ease-out) both;
  animation-delay: var(--rise-delay, 0ms);
}

.toast {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
  transition-property: opacity, transform;
  transition-duration: 150ms;
  transition-timing-function: var(--ease-out);
}

.toast[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition-duration: 240ms;
}

@media (prefers-reduced-motion: reduce) {
  .toast,
  .toast[data-open="true"] {
    transform: none;
  }
  /* existing .rise, .dialog rules stay */
}
```

Delete `@keyframes toast-in`, `@keyframes toast-out`, `.toast-enter`, `.toast-exit`, and their two reduced-motion overrides. Keep `fade-out` (still used by the dialog backdrop).

## Repo conventions to follow

- Easing token `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` in `app/globals.css:25`.
- Exit faster than entrance is already the rule for the dialog: `.dialog[open]` 220 ms / `.dialog-closing[open]` 150 ms in `app/globals.css`.
- Reduced motion keeps opacity, drops movement (existing `.rise` rule in the `@media (prefers-reduced-motion: reduce)` block, `app/globals.css:453`).

## Steps

1. In `components/toast.tsx`, replace the `phase` state with `open` / `gone` as shown in Target; keep the URL-param cleanup effect unchanged; wire the Dismiss button to `setOpen(false)`.
2. In `app/globals.css`, delete the two toast keyframes, the two toast classes and their reduced-motion overrides; add the `.toast` / `.toast[data-open="true"]` rules and the reduced-motion `transform: none` override.
3. In the reduced-motion block, keep `.rise` → `fade-in` 200 ms as is.

## Boundaries

- Do NOT change the toast markup structure, copy, timing constants (`VISIBLE_MS = 4200`, `EXIT_MS = 160`), or the `clearParam` URL cleanup.
- Do NOT touch dialog animations or `fade-in` / `fade-out` / `dialog-in` / `dialog-out`.
- Do NOT add dependencies.

## Verification

- **Mechanical**: `npm run build` → compiles; `npm run check` → 20 checks pass.
- **Feel check**: create a batch, then on the detail page:
  - Toast fades/slides in from 10 px above over ~240 ms; it does not flash at full opacity first.
  - Click Dismiss within the first ~150 ms of the entrance: the toast reverses from its current half-entered position without jumping to full opacity; it is removed ~150 ms later.
  - Let a toast auto-dismiss: it stays 4.2 s, leaves over ~150 ms, and the URL no longer contains `?created=1`.
  - Reload after it disappears: no toast reappears.
  - DevTools → Animations at 10% playback: entrance is a single smooth interpolation, no restart.
  - Rendering → emulate `prefers-reduced-motion: reduce`: toast fades in/out in place with no translate or scale; verify with `getComputedStyle(el).transform === "none"`.
- **Done when**: no `toast-in` / `toast-out` / `.toast-enter` / `.toast-exit` references remain, and the early-dismiss check passes.

## Notes

Applied as specified. The reduced-motion check was verified by forcing `prefers-reduced-motion: reduce` in the QA browser.
