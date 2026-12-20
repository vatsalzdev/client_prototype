import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/skeleton";

export default function BatchLoading() {
  return (
    <main
      className="mx-auto w-full max-w-[480px] px-4 pt-5 sm:px-6 sm:pt-8"
      style={{ paddingBottom: "calc(156px + env(safe-area-inset-bottom))" }}
      aria-busy="true"
      aria-live="polite"
    >
      <p className="sr-only">Loading batch details…</p>

      <header className="flex flex-col items-start gap-1.5">
        <Logo />
        <p className="text-meta text-muted-on-bg">Sustainable. Organic. Healthy. Affordable.</p>
      </header>

      <div className="sheet mt-6 overflow-hidden" aria-hidden="true">
        <div className="px-5 pb-6 pt-6 sm:px-7 sm:pt-7">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-5 h-9 w-4/5" />
          <Skeleton className="mt-2 h-9 w-3/5" />
          <Skeleton className="mt-7 h-3 w-20" />
          <Skeleton className="mt-2.5 h-6 w-11/12" />
          <Skeleton className="mt-2 h-6 w-2/3" />
        </div>
        <div className="space-y-3.5 px-5 pb-6 sm:px-7">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 border-t border-line pt-3.5">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 border-t border-line px-5 py-5 sm:px-7">
          <Skeleton className="size-10 flex-none rounded-control" />
          <div className="flex-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-2 h-3 w-20" />
          </div>
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
    </main>
  );
}
