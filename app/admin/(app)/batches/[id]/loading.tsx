import { Skeleton } from "@/components/skeleton";

export default function BatchDetailLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading batch…</p>

      <div aria-hidden="true">
        <Skeleton className="h-4 w-20" />
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="mt-2.5 h-4 w-36" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-11 w-20 rounded-control" />
            <Skeleton className="h-11 w-24 rounded-control" />
          </div>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="sheet overflow-hidden">
            <div className="border-b border-line px-5 py-5 sm:px-6">
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="space-y-5 px-5 py-5 sm:px-6">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <div key={row} className="flex items-center justify-between gap-6">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-4 w-36" />
                </div>
              ))}
            </div>
          </div>

          <div className="sheet overflow-hidden">
            <div className="border-b border-line px-5 py-5 sm:px-6">
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-5 sm:flex-row">
                <Skeleton className="size-[164px] flex-none rounded-control" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="mt-5 h-3 w-16" />
                  <Skeleton className="h-3.5 w-4/5" />
                  <Skeleton className="mt-4 h-11 w-28 rounded-control" />
                </div>
              </div>
              <div className="mt-6 space-y-2.5 border-t border-line pt-5">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-11 w-full rounded-control" />
                <Skeleton className="h-11 w-full rounded-control" />
                <Skeleton className="h-3.5 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
