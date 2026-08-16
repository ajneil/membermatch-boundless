import { z } from "zod";

export const RecommendRequestSchema = z.object({
  request: z.string().min(10).max(1000),
  memberContext: z
    .object({
      lifeStage: z
        .enum(["working", "retired", "family", "carer", "flexible"])
        .optional(),
      interests: z.array(z.string().max(50)).max(8).optional(),
      location: z.string().max(100).optional(),
    })
    .optional(),
});

export const RecommendationItemSchema = z.object({
  benefitId: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  reason: z.string().min(1),
  confidence: z.enum(["low", "medium", "high"]),
});

// Validates RAW MODEL OUTPUT: the model must propose 1–5 recommendations.
// Zero recommendations from the model is a failure and triggers the retry path.
export const AiRecommendationSchema = z.object({
  userIntentSummary: z.string().min(1),
  recommendations: z.array(RecommendationItemSchema).min(1).max(5),
  missingInformation: z.array(z.string()),
  followUpQuestion: z.string().optional(),
});

// A grounded recommendation item. After grounding, each surviving item also
// carries the benefit `description` taken from the catalogue (never the model),
// so the UI can show real catalogue detail. The raw-model-output item schema
// (RecommendationItemSchema) is deliberately left without a description.
export const GroundedRecommendationItemSchema = RecommendationItemSchema.extend({
  description: z.string().min(1),
});

// The API 200 response body. After grounding drops any invented benefitIds, the
// list may legitimately be empty — so this allows 0–5. An empty array is the
// valid empty-state payload (a 200, not an error). This is what the route returns
// and what the UI client parses. Items are grounded, so they include the
// catalogue-sourced description.
export const RecommendationResponseSchema = z.object({
  userIntentSummary: z.string().min(1),
  recommendations: z.array(GroundedRecommendationItemSchema).max(5),
  missingInformation: z.array(z.string()),
  followUpQuestion: z.string().optional(),
});
