import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { generateRecommendationCompletion } from "../server/provider";
import { AiRecommendationSchema } from "../schema";

describe("generateRecommendationCompletion (mock dispatch)", () => {
  const original = process.env.AI_PROVIDER;
  beforeEach(() => {
    process.env.AI_PROVIDER = "mock";
  });
  afterEach(() => {
    process.env.AI_PROVIDER = original;
  });

  it("returns parseable, schema-valid JSON in mock mode with no credentials", async () => {
    const raw = await generateRecommendationCompletion({ prompt: "anything" });
    const parsed = AiRecommendationSchema.safeParse(JSON.parse(raw));
    expect(parsed.success).toBe(true);
  });
});
