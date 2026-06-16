import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Drive auth and pipeline outcomes directly. AI_PROVIDER=live so the auth check runs.
const verify = vi.fn();
const recommendFn = vi.fn();

vi.mock("../../../lib/auth/verify-token", async () => {
  const actual = await vi.importActual<typeof import("../../../lib/auth/verify-token")>(
    "../../../lib/auth/verify-token"
  );
  return { ...actual, verifyRequestToken: (...a: unknown[]) => verify(...a) };
});

vi.mock("../server/recommend", async () => {
  const actual = await vi.importActual<typeof import("../server/recommend")>(
    "../server/recommend"
  );
  return { ...actual, recommend: (...a: unknown[]) => recommendFn(...a) };
});

import { POST } from "../../../app/api/recommend/route";
import { ProviderUnavailableError } from "../server/provider";
import { RecommendationParseError } from "../server/recommend";
import { AuthError } from "../../../lib/auth/verify-token";
import { __resetRateLimitStore } from "../../../lib/http/rate-limit";

function post(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/recommend", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer test-token",
        ...headers,
      },
      body: JSON.stringify(body),
    })
  );
}

const goodBody = { request: "Affordable days out with my grandchildren." };

describe("POST /api/recommend error mapping (live mode, mocked deps)", () => {
  const original = process.env.AI_PROVIDER;
  beforeEach(() => {
    process.env.AI_PROVIDER = "live";
    verify.mockReset();
    recommendFn.mockReset();
    __resetRateLimitStore();
  });
  afterEach(() => {
    process.env.AI_PROVIDER = original;
  });

  it("returns 401 when the token is invalid", async () => {
    verify.mockImplementationOnce(() => Promise.reject(new AuthError()));
    const res = await post(goodBody, { "x-forwarded-for": "ip-401" });
    expect(res.status).toBe(401);
    expect(typeof (await res.json()).error).toBe("string");
    expect(recommendFn).not.toHaveBeenCalled();
  });

  it("returns 502 when the provider chain is exhausted", async () => {
    verify.mockResolvedValue("uid-1");
    recommendFn.mockImplementationOnce(() => Promise.reject(new ProviderUnavailableError()));
    const res = await post(goodBody, { "x-forwarded-for": "ip-502a" });
    expect(res.status).toBe(502);
    const json = await res.json();
    expect(typeof json.error).toBe("string");
    expect(JSON.stringify(json)).not.toContain("ProviderUnavailableError");
  });

  it("returns 502 when model output cannot be validated", async () => {
    verify.mockResolvedValue("uid-1");
    recommendFn.mockImplementationOnce(() => Promise.reject(new RecommendationParseError()));
    const res = await post(goodBody, { "x-forwarded-for": "ip-502b" });
    expect(res.status).toBe(502);
  });

  it("returns 200 with empty recommendations when grounding drops everything", async () => {
    verify.mockResolvedValue("uid-1");
    recommendFn.mockResolvedValueOnce({
      userIntentSummary: "We could not confidently match your request.",
      recommendations: [],
      missingInformation: ["Tell us a bit more about what you enjoy."],
      followUpQuestion: "What kind of activities are you interested in?",
    });
    const res = await post(goodBody, { "x-forwarded-for": "ip-empty" });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.recommendations).toEqual([]);
  });

  it("returns 500 for an unexpected error", async () => {
    verify.mockResolvedValue("uid-1");
    recommendFn.mockImplementationOnce(() => Promise.reject(new Error("boom")));
    const res = await post(goodBody, { "x-forwarded-for": "ip-500" });
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("boom");
  });
});
