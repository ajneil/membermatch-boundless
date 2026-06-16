// Minimal in-memory fixed-window rate limiter for /api/recommend. Per-process
// only (resets on redeploy, not shared across instances) — a deliberate prototype
// trade-off; production would use a shared store (e.g. Redis). Keyed by uid (or a
// client identifier in mock mode).

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

type Bucket = { count: number; resetAt: number };

const store = new Map<string, Bucket>();

// `now` is injectable so the window-reset behaviour is testable without timers.
export function rateLimit(
  key: string,
  opts: RateLimitOptions,
  now: number = Date.now()
): RateLimitResult {
  const existing = store.get(key);

  if (!existing || now >= existing.resetAt) {
    const bucket: Bucket = { count: 1, resetAt: now + opts.windowMs };
    store.set(key, bucket);
    return { allowed: true, remaining: opts.limit - 1, resetAt: bucket.resetAt };
  }

  if (existing.count >= opts.limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: opts.limit - existing.count,
    resetAt: existing.resetAt,
  };
}

// Test-only: clears the in-memory store between cases.
export function __resetRateLimitStore(): void {
  store.clear();
}
