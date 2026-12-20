import { cn } from "@/lib/cn";

/** Decorative loading block. Pulse only runs when the user allows motion. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("rounded-md bg-[#e4e0d9] motion-safe:animate-pulse", className)} />;
}
