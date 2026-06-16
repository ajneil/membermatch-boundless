import { describe, it, expect } from "vitest";
import { groundRecommendation } from "../server/grounding";
import { getBenefitById } from "../server/catalogue";
import type { AiRecommendation } from "../types";

const valid = getBenefitById("local-social-groups")!;
const valid2 = getBenefitById("volunteering-network")!;

function aiResponse(overrides: Partial<AiRecommendation> = {}): AiRecommendation {
  return {
    userIntentSummary: "Looking for local social activities.",
    recommendations: [
      {
        benefitId: "local-social-groups",
        title: "MODEL TITLE",
        category: "MODEL CATEGORY",
        reason: "Regular local meetups.",
        confidence: "high",
      },
    ],
    missingInformation: [],
    followUpQuestion: "Where are you based?",
    ...overrides,
  };
}

describe("groundRecommendation", () => {
  it("drops recommendations whose benefitId is not in the catalogue", () => {
    const result = groundRecommendation(
      aiResponse({
        recommendations: [
          {
            benefitId: "made-up-benefit",
            title: "Invented",
            category: "Fake",
            reason: "nope",
            confidence: "high",
          },
          {
            benefitId: "local-social-groups",
            title: "MODEL TITLE",
            category: "MODEL CATEGORY",
            reason: "Regular local meetups.",
            confidence: "high",
          },
        ],
      })
    );
    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].benefitId).toBe("local-social-groups");
  });

  it("overwrites title and category from the catalogue, never the model", () => {
    const result = groundRecommendation(aiResponse());
    expect(result.recommendations[0].title).toBe(valid.title);
    expect(result.recommendations[0].category).toBe(valid.category);
    expect(result.recommendations[0].title).not.toBe("MODEL TITLE");
  });

  it("takes description from the catalogue, never the model", () => {
    const result = groundRecommendation(aiResponse());
    expect(result.recommendations[0].description).toBe(valid.description);
  });

  it("preserves model-authored reason and confidence", () => {
    const result = groundRecommendation(aiResponse());
    expect(result.recommendations[0].reason).toBe("Regular local meetups.");
    expect(result.recommendations[0].confidence).toBe("high");
  });

  it("keeps userIntentSummary, missingInformation and followUpQuestion", () => {
    const result = groundRecommendation(aiResponse());
    expect(result.userIntentSummary).toBe("Looking for local social activities.");
    expect(result.followUpQuestion).toBe("Where are you based?");
    expect(result.missingInformation).toEqual([]);
  });

  it("returns an empty recommendations array when all are invented (valid empty state)", () => {
    const result = groundRecommendation(
      aiResponse({
        recommendations: [
          {
            benefitId: "ghost-benefit",
            title: "x",
            category: "y",
            reason: "z",
            confidence: "low",
          },
        ],
      })
    );
    expect(result.recommendations).toEqual([]);
  });

  it("preserves the model's ordering of valid recommendations", () => {
    const result = groundRecommendation(
      aiResponse({
        recommendations: [
          {
            benefitId: "volunteering-network",
            title: "m",
            category: "m",
            reason: "second",
            confidence: "medium",
          },
          {
            benefitId: "local-social-groups",
            title: "m",
            category: "m",
            reason: "first",
            confidence: "high",
          },
        ],
      })
    );
    expect(result.recommendations.map((r) => r.benefitId)).toEqual([
      valid2.id,
      valid.id,
    ]);
  });
});
