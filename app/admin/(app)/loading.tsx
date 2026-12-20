import { Skeleton } from "@/components/skeleton";

export default function AdminListLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading batches…</p>

      <div className="flex items-end justify-between gap-4" aria-hidden="true">
        <div>
          <Skeleton className="h-7 w-28" />
          <Skeleton className="mt-2.5 h-3.5 w-24" />
        </div>
        <Skeleton className="h-11 w-28 rounded-control" />
      </div>

      <div className="sheet mt-6 overflow-hidden" aria-hidden="true">
        <div className="border-b border-line p-4 sm:px-5">
          <Skeleton className="h-11 w-full max-w-md rounded-control" />
        </div>

        <div className="hidden md:block">
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-40" />
            <Skeleton className="ml-auto h-3 w-20" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="size-4" />
          </div>
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-3 border-b border-line px-5 py-5 last:border-b-0">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-44" />
              <Skeleton className="ml-auto h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-24" />
              <Skeleton className="size-4" />
            </div>
          ))}
        </div>

        <div className="space-y-5 p-4 md:hidden">
          {[0, 1, 2, 3].map((row) => (
            <div key={row}>
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-4 w-2/3" />
              <Skeleton className="mt-2 h-3 w-1/2" />
              <Skeleton className="mt-2.5 h-6 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
