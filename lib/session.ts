// Subpath imports keep the JWE (compression) code out of the Edge middleware bundle.
import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

export const SESSION_COOKIE = "soha_admin_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days
const SESSION_ISSUER = "soha-batch-trace";

function getSessionKey(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  // A short secret is treated as not configured rather than silently weakening HS256.
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

export function isSessionConfigured(): boolean {
  const hasSecret = Boolean(getSessionKey());
  const hasPassword = Boolean(process.env.ADMIN_PASSWORD);
  return hasSecret && hasPassword;
}

/** Signs a 7-day admin session JWT. Throws if SESSION_SECRET is missing or short. */
export async function signSessionToken(now: Date = new Date()): Promise<string> {
  const key = getSessionKey();
  if (!key) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(SESSION_ISSUER)
    .setIssuedAt(Math.floor(now.getTime() / 1000))
    .setExpirationTime(Math.floor(now.getTime() / 1000) + SESSION_MAX_AGE_SECONDS)
    .sign(key);
}

/** True only for a valid, unexpired token signed with the current SESSION_SECRET. */
export async function verifySessionToken(token: string): Promise<boolean> {
  const key = getSessionKey();
  if (!key || !token) return false;
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: SESSION_ISSUER,
    });
    return payload.role === "admin";
  } catch {
    return false;
  }
}
