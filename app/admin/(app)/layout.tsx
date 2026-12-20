import { AdminHeader } from "@/components/admin/admin-header";
import { requireAdmin } from "@/lib/auth";

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-dvh flex-col">
      <AdminHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
