import { describe, it, expect } from "vitest";
import {
  AiRecommendationSchema,
  RecommendRequestSchema,
  RecommendationResponseSchema,
} from "../schema";
import { catalogue, catalogueIds, getBenefitById } from "../server/catalogue";
import { buildMockRecommendation } from "../server/provider.mock";
import { groundRecommendation } from "../server/grounding";

describe("RecommendRequestSchema", () => {
  it("accepts a valid request", () => {
    const result = RecommendRequestSchema.safeParse({
      request: "I want affordable days out with my grandchildren.",
      memberContext: { lifeStage: "retired", interests: ["family"], location: "Leeds" },
    });
    expect(result.success).toBe(true);
  });

  it("rejects a too-short request", () => {
    const result = RecommendRequestSchema.safeParse({ request: "hi" });
    expect(result.success).toBe(false);
  });

  it("rejects an over-long interest (bounds the injection surface)", () => {
    const result = RecommendRequestSchema.safeParse({
      request: "I'm looking for local activities.",
      memberContext: { interests: ["x".repeat(51)] },
    });
    expect(result.success).toBe(false);
  });
});

describe("AiRecommendationSchema", () => {
  const base = buildMockRecommendation();

  it("accepts a well-formed payload", () => {
    expect(AiRecommendationSchema.safeParse(base).success).toBe(true);
  });

  it("rejects an invalid confidence value", () => {
    const bad = {
      ...base,
      recommendations: [{ ...base.recommendations[0], confidence: "certain" }],
    };
    expect(AiRecommendationSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a missing required field", () => {
    const { userIntentSummary, ...missing } = base;
    void userIntentSummary;
    expect(AiRecommendationSchema.safeParse(missing).success).toBe(false);
  });

  it("rejects zero recommendations as model output", () => {
    const empty = { ...base, recommendations: [] };
    expect(AiRecommendationSchema.safeParse(empty).success).toBe(false);
  });
});

describe("RecommendationResponseSchema (post-grounding API body)", () => {
  // The response schema validates the POST-grounding body, whose items carry the
  // catalogue-sourced description. So the fixture must be a grounded body, not
  // the raw mock model output.
  const grounded = groundRecommendation(buildMockRecommendation());

  it("accepts an empty recommendations array as a valid empty-state response", () => {
    const empty = { ...grounded, recommendations: [] };
    expect(RecommendationResponseSchema.safeParse(empty).success).toBe(true);
  });

  it("accepts a normal populated response", () => {
    expect(RecommendationResponseSchema.safeParse(grounded).success).toBe(true);
  });
});

describe("catalogue", () => {
  it("has unique ids", () => {
    expect(new Set(catalogueIds).size).toBe(catalogue.length);
  });

  it("resolves a known id and rejects an unknown one", () => {
    expect(getBenefitById("theme-park-passes")?.category).toBe("Days out");
    expect(getBenefitById("does-not-exist")).toBeUndefined();
  });
});

describe("mock provider", () => {
  const mock = buildMockRecommendation();

  it("passes schema validation", () => {
    expect(AiRecommendationSchema.safeParse(mock).success).toBe(true);
  });

  it("only references catalogue ids (grounded), with matching titles/categories", () => {
    for (const rec of mock.recommendations) {
      const benefit = getBenefitById(rec.benefitId);
      expect(benefit).toBeDefined();
      expect(rec.title).toBe(benefit!.title);
      expect(rec.category).toBe(benefit!.category);
    }
  });
});
