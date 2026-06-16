import { getBenefitById } from "./catalogue";
import type { AiRecommendation } from "../types";

// Deterministic, schema-valid, catalogue-grounded response so the app runs and
// tests pass with no credentials. Titles/categories are sourced from the
// catalogue so the mock stays in sync with it.
function item(benefitId: string, reason: string, confidence: "low" | "medium" | "high") {
  const benefit = getBenefitById(benefitId);
  if (!benefit) {
    throw new Error(`Mock provider references unknown benefitId: ${benefitId}`);
  }
  return {
    benefitId: benefit.id,
    title: benefit.title,
    category: benefit.category,
    reason,
    confidence,
  };
}

export function buildMockRecommendation(): AiRecommendation {
  return {
    userIntentSummary:
      "You're looking for affordable, enjoyable days out and activities you can share with family.",
    recommendations: [
      item(
        "soft-play-family-passes",
        "Discounted soft play and indoor activity passes suit younger children and school-holiday days out.",
        "high"
      ),
      item(
        "theme-park-passes",
        "Reduced theme park and attraction entry covers bigger family days out at a lower cost.",
        "medium"
      ),
      item(
        "heritage-garden-membership",
        "A heritage and garden pass offers relaxed, repeatable visits close to home for all ages.",
        "low"
      ),
    ],
    missingInformation: [
      "Your location, so nearby venues can be prioritised.",
      "A rough budget per outing.",
      "The ages of the children involved.",
    ],
    followUpQuestion:
      "Whereabouts are you based, and what age range are the children you'd be taking?",
  };
}

export async function generateMockCompletion(): Promise<string> {
  return JSON.stringify(buildMockRecommendation());
}
