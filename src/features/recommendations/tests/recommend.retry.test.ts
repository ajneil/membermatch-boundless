import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the provider so we can drive the parse/Zod content-retry path directly.
const generate = vi.fn();
vi.mock("../server/provider", () => ({
  generateRecommendationCompletion: (...args: unknown[]) => generate(...args),
}));

import { recommend, RecommendationParseError } from "../server/recommend";
import { buildMockRecommendation } from "../server/provider.mock";

const validJson = () => JSON.stringify(buildMockRecommendation());

describe("recommend content retry", () => {
  beforeEach(() => generate.mockReset());

  it("retries once when the first response is malformed JSON, then succeeds", async () => {
    generate.mockResolvedValueOnce("not json at all").mockResolvedValueOnce(validJson());
    const result = await recommend({ request: "local social activities please" });
    expect(generate).toHaveBeenCalledTimes(2);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  it("retries once when the first response fails Zod, then succeeds", async () => {
    generate
      .mockResolvedValueOnce(JSON.stringify({ userIntentSummary: "x" })) // missing fields
      .mockResolvedValueOnce(validJson());
    const result = await recommend({ request: "local social activities please" });
    expect(generate).toHaveBeenCalledTimes(2);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  it("throws RecommendationParseError when both attempts are invalid", async () => {
    generate.mockResolvedValue("still not json");
    await expect(
      recommend({ request: "local social activities please" })
    ).rejects.toBeInstanceOf(RecommendationParseError);
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it("does not retry provider-unavailable errors (those are not content failures)", async () => {
    // one-shot reject: recommend should not retry, so a single rejection is enough
    generate.mockImplementationOnce(() => Promise.reject(new Error("provider down")));
    let caught: unknown;
    try {
      await recommend({ request: "local social activities please" });
    } catch (err) {
      caught = err;
    }
    expect((caught as Error).message).toBe("provider down");
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
