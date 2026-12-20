import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginLimiter } from "./rate-limit";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "./session";

/** True when the request carries a valid, unexpired admin session cookie. */
export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : false;
}

/** Gate for admin pages and server actions. Middleware is the first gate; this is defence in depth. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

/**
 * Constant-time password check. Both sides are SHA-256 hashed first so the
 * comparison is always between two equal-length 32-byte buffers and the
 * password length is not leaked through timing.
 */
export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const candidateHash = createHash("sha256").update(candidate, "utf8").digest();
  const expectedHash = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(candidateHash, expectedHash);
}


/**
 * Secure cookies are only stored over HTTPS; over plain HTTP (e.g. LAN dev)
 * `secure: true` makes the browser drop the Set-Cookie entirely.
 */
async function isRequestHttps(): Promise<boolean> {
  const headerList = await headers();
  const proto = headerList.get("x-forwarded-proto");
  return proto ? proto.split(",")[0]?.trim() === "https" : false;
}

export async function startAdminSession(): Promise<void> {
  const token = await signSessionToken();
  const secure = await isRequestHttps();
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function endAdminSession(): Promise<void> {
  const store = await cookies();
  const secure = await isRequestHttps();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/** Best-effort client identifier for the login rate limiter. */
export async function getClientKey(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || headerList.get("x-real-ip")?.trim() || "local";
}

export { loginLimiter };
