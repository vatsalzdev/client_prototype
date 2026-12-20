import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { LoginForm } from "@/components/admin/login-form";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Staff sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <header>
          <Logo />
          <p className="mt-2 text-meta text-muted-on-bg">Sustainable. Organic. Healthy. Affordable.</p>
        </header>

        <section className="sheet mt-6 p-6 sm:p-8" aria-labelledby="login-title">
          <h1 id="login-title" className="font-display text-h2 font-semibold text-ink">
            Staff sign in
          </h1>
          <p className="mt-2 text-ui text-muted">
            Enter the admin password to register batches and manage QR codes.
          </p>
          <LoginForm />
        </section>

        <p className="mt-6 text-meta text-muted-on-bg">SOHA Organics, Noida</p>
      </div>
    </main>
  );
}
