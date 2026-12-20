"use server";

import { redirect } from "next/navigation";
import {
  endAdminSession,
  getClientKey,
  loginLimiter,
  startAdminSession,
  verifyAdminPassword,
} from "@/lib/auth";
import { isSessionConfigured } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export type LoginState = { error: string | null };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const raw = formData.get("password");
  const parsed = loginSchema.safeParse({ password: typeof raw === "string" ? raw : "" });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter the admin password." };
  }

  const clientKey = await getClientKey();
  const gate = loginLimiter.check(clientKey);
  if (!gate.allowed) {
    const minutes = Math.max(1, Math.ceil(gate.retryAfterSeconds / 60));
    return { error: `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.` };
  }

  if (!isSessionConfigured()) {
    return {
      error:
        "Admin sign-in isn’t configured yet. Add ADMIN_PASSWORD and a 32+ character SESSION_SECRET on the server.",
    };
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    loginLimiter.recordFailure(clientKey);
    return { error: "That password doesn’t match. Check it and try again." };
  }

  loginLimiter.reset(clientKey);
  await startAdminSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await endAdminSession();
  redirect("/admin/login");
}
