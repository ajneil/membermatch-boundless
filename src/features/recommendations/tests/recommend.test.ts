import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { recommend } from "../server/recommend";
import { RecommendationResponseSchema } from "../schema";
import { getBenefitById } from "../server/catalogue";

describe("recommend (mock mode, end-to-end pipeline)", () => {
  const original = process.env.AI_PROVIDER;
  beforeEach(() => {
    process.env.AI_PROVIDER = "mock";
  });
  afterEach(() => {
    process.env.AI_PROVIDER = original;
  });

  it("returns a grounded response that passes RecommendationResponseSchema", async () => {
    const result = await recommend({
      request: "Affordable days out with my grandchildren.",
    });
    expect(RecommendationResponseSchema.safeParse(result).success).toBe(true);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  it("sources title and category from the catalogue, not the model", async () => {
    const result = await recommend({
      request: "Affordable days out with my grandchildren.",
    });
    for (const rec of result.recommendations) {
      const benefit = getBenefitById(rec.benefitId);
      expect(benefit).toBeDefined();
      expect(rec.title).toBe(benefit!.title);
      expect(rec.category).toBe(benefit!.category);
    }
  });
});
