import { describe, it, expect, beforeEach } from "vitest";
import { rateLimit, __resetRateLimitStore } from "./rate-limit";

describe("rateLimit (in-memory fixed window)", () => {
  beforeEach(() => __resetRateLimitStore());

  it("allows requests up to the limit", () => {
    const opts = { limit: 3, windowMs: 1000 };
    expect(rateLimit("user-a", opts).allowed).toBe(true);
    expect(rateLimit("user-a", opts).allowed).toBe(true);
    expect(rateLimit("user-a", opts).allowed).toBe(true);
  });

  it("blocks the request after the limit is exceeded", () => {
    const opts = { limit: 2, windowMs: 1000 };
    rateLimit("user-b", opts);
    rateLimit("user-b", opts);
    const third = rateLimit("user-b", opts);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });

  it("tracks limits independently per key", () => {
    const opts = { limit: 1, windowMs: 1000 };
    expect(rateLimit("user-c", opts).allowed).toBe(true);
    expect(rateLimit("user-c", opts).allowed).toBe(false);
    expect(rateLimit("user-d", opts).allowed).toBe(true);
  });

  it("resets after the window elapses", () => {
    const opts = { limit: 1, windowMs: 50 };
    expect(rateLimit("user-e", opts).allowed).toBe(true);
    expect(rateLimit("user-e", opts).allowed).toBe(false);
    const now = Date.now() + 100;
    expect(rateLimit("user-e", opts, now).allowed).toBe(true);
  });

  it("reports remaining count", () => {
    const opts = { limit: 3, windowMs: 1000 };
    expect(rateLimit("user-f", opts).remaining).toBe(2);
    expect(rateLimit("user-f", opts).remaining).toBe(1);
    expect(rateLimit("user-f", opts).remaining).toBe(0);
  });
});
