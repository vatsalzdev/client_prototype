import { cn } from "@/lib/cn";

/** The only badge in the admin list: dot + word, never color alone. */
export function StatusChip({ expired }: { expired: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-label font-semibold",
        expired ? "bg-danger-soft text-danger" : "bg-brand-soft text-brand",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 flex-none rounded-full", expired ? "bg-danger" : "bg-brand")}
      />
      {expired ? "Expired" : "Within date"}
    </span>
  );
}
