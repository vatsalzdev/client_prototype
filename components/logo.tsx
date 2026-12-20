import { cn } from "@/lib/cn";

/**
 * Text-based wordmark placeholder. Swap the two spans for a real SVG here and
 * every surface (public page, admin header, login, landing) picks it up.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-[0.4rem] leading-none", className)}>
      <span className="font-display text-[1.375rem] font-semibold tracking-[0.08em] text-brand">SOHA</span>
      <span className="text-[0.625rem] font-bold uppercase tracking-[0.2em] text-muted-on-bg">Organics</span>
    </span>
  );
}
