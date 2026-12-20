import { Skeleton } from "@/components/skeleton";

export default function NewBatchLoading() {
  return (
    <div className="max-w-2xl" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading new batch form…</p>
      <div aria-hidden="true">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="mt-5 h-7 w-36" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
        <div className="sheet mt-6 space-y-6 p-5 sm:p-7">
          {[0, 1, 2].map((field) => (
            <div key={field}>
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-2.5 h-11 w-full rounded-control" />
              <Skeleton className="mt-2 h-3 w-48" />
            </div>
          ))}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-2.5 h-11 w-full rounded-control" />
            </div>
            <div>
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-2.5 h-11 w-full rounded-control" />
            </div>
          </div>
          <div className="border-t border-line pt-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-2 h-3.5 w-3/4" />
            <Skeleton className="mt-4 h-24 w-full rounded-[14px]" />
          </div>
          <div className="flex gap-3 border-t border-line pt-6">
            <Skeleton className="h-11 w-32 rounded-control" />
            <Skeleton className="h-11 w-20 rounded-control" />
          </div>
        </div>
      </div>
    </div>
  );
}
