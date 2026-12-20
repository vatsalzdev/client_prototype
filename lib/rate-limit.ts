export type RateLimiter = {
  /** Whether the key may attempt now. `retryAfterSeconds` is 0 when allowed. */
  check(key: string): { allowed: boolean; retryAfterSeconds: number };
  /** Record one failed attempt in the current window. */
  recordFailure(key: string): void;
  /** Clear a key after a successful attempt. */
  reset(key: string): void;
};

/**
 * In-memory fixed-window limiter. One Map per server instance, which is enough
 * for a single admin login on a small deployment.
 * shortcut: per-instance state, so serverless instances don't share counts; move to
 * Upstash/Redis or a Postgres table if login abuse becomes real.
 */
export function createRateLimiter(options: {
  max?: number;
  windowMs?: number;
  now?: () => number;
  maxKeys?: number;
} = {}): RateLimiter {
  const max = options.max ?? 5;
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const now = options.now ?? Date.now;
  const maxKeys = options.maxKeys ?? 1000;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  function pruneExpired(currentTime: number) {
    if (buckets.size < maxKeys) return;
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= currentTime) buckets.delete(key);
    }
    // Still full of live buckets: drop the oldest to keep memory bounded.
    if (buckets.size >= maxKeys) {
      const oldest = buckets.keys().next().value;
      if (oldest !== undefined) buckets.delete(oldest);
    }
  }

  return {
    check(key) {
      const bucket = buckets.get(key);
      const currentTime = now();
      if (!bucket || bucket.resetAt <= currentTime || bucket.count < max) {
        return { allowed: true, retryAfterSeconds: 0 };
      }
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - currentTime) / 1000)),
      };
    },
    recordFailure(key) {
      const currentTime = now();
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= currentTime) {
        pruneExpired(currentTime);
        buckets.set(key, { count: 1, resetAt: currentTime + windowMs });
        return;
      }
      bucket.count += 1;
    },
    reset(key) {
      buckets.delete(key);
    },
  };
}

/** 5 failed logins per IP per 15 minutes. */
export const loginLimiter = createRateLimiter({ max: 5, windowMs: 15 * 60 * 1000 });
