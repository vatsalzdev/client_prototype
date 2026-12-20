import Link from "next/link";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/admin/login/actions";
import { Logo } from "@/components/logo";

export function AdminHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin"
            className="flex min-h-11 items-center rounded-lg"
            aria-label="SOHA Batch Trace — all batches"
          >
            <Logo />
          </Link>
          <span aria-hidden="true" className="hidden h-5 w-px bg-line-strong sm:block" />
          <span className="hidden text-meta font-medium text-muted-on-bg sm:inline">Batch Trace</span>
        </div>

        <nav className="flex items-center gap-1" aria-label="Admin">
          <Link href="/admin" className="btn btn-ghost px-3">
            Batches
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost px-3 text-muted-on-bg">
              <LogOut size={16} strokeWidth={2} aria-hidden="true" />
              Log out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
