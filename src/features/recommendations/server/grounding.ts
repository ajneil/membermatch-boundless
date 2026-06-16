import { getBenefitById } from "./catalogue";
import type { AiRecommendation, RecommendationResponse } from "../types";

// Grounding enforces the core product guarantee: the AI cannot recommend a
// benefit that does not exist. Zod has already checked the *shape*; this checks
// the *content* against the catalogue.
//
//  - Any recommendation whose benefitId is not in the catalogue is dropped.
//  - For survivors, title, category and description are taken from the
//    catalogue, so the display data the user sees never comes from the model.
//  - reason and confidence are model-authored and kept as-is.
//
// The result may legitimately have zero recommendations (the model invented all
// of them). That is the valid empty-state payload — a 200, not an error — which
// is why this returns a RecommendationResponse (0–5), not an AiRecommendation.
export function groundRecommendation(
  ai: AiRecommendation
): RecommendationResponse {
  const recommendations = ai.recommendations.flatMap((rec) => {
    const benefit = getBenefitById(rec.benefitId);
    if (!benefit) return [];
    return [
      {
        benefitId: benefit.id,
        title: benefit.title,
        category: benefit.category,
        description: benefit.description,
        reason: rec.reason,
        confidence: rec.confidence,
      },
    ];
  });

  return {
    userIntentSummary: ai.userIntentSummary,
    recommendations,
    missingInformation: ai.missingInformation,
    followUpQuestion: ai.followUpQuestion,
  };
}
