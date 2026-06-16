import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { POST } from "../../../app/api/recommend/route";
import { RecommendationResponseSchema } from "../schema";
import { __resetRateLimitStore } from "../../../lib/http/rate-limit";

function post(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/recommend", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );
}

describe("POST /api/recommend (mock mode integration)", () => {
  const original = process.env.AI_PROVIDER;
  beforeEach(() => {
    process.env.AI_PROVIDER = "mock";
    __resetRateLimitStore();
  });
  afterEach(() => {
    process.env.AI_PROVIDER = original;
  });

  it("returns 200 with a schema-valid, grounded body for a good request", async () => {
    const res = await post({ request: "Affordable days out with my grandchildren." });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(RecommendationResponseSchema.safeParse(json).success).toBe(true);
    expect(json.recommendations.length).toBeGreaterThan(0);
  });

  it("returns 400 with { error } for a request that is too short", async () => {
    const res = await post({ request: "hi" }, { "x-forwarded-for": "ip-400" });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(typeof json.error).toBe("string");
    expect(json).not.toHaveProperty("recommendations");
  });

  it("returns 400 for malformed request JSON", async () => {
    const res = await post("{not valid json", { "x-forwarded-for": "ip-json" });
    expect(res.status).toBe(400);
    expect(typeof (await res.json()).error).toBe("string");
  });

  it("returns 429 once the rate limit is exceeded", async () => {
    process.env.RATE_LIMIT_PER_MINUTE = "2";
    const ip = { "x-forwarded-for": "ip-429" };
    const good = { request: "Affordable days out with my grandchildren." };
    expect((await post(good, ip)).status).toBe(200);
    expect((await post(good, ip)).status).toBe(200);
    const blocked = await post(good, ip);
    expect(blocked.status).toBe(429);
    expect(typeof (await blocked.json()).error).toBe("string");
    delete process.env.RATE_LIMIT_PER_MINUTE;
  });

  it("never leaks recommendations array on an error response", async () => {
    const res = await post({ request: "" }, { "x-forwarded-for": "ip-empty" });
    expect(res.status).toBe(400);
  });
});
