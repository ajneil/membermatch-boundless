import { z } from "zod";

export const RecommendRequestSchema = z.object({
  request: z.string().min(10).max(1000),
  memberContext: z
    .object({
      lifeStage: z
        .enum(["working", "retired", "family", "carer", "flexible"])
        .optional(),
      interests: z.array(z.string()).max(8).optional(),
      location: z.string().max(100).optional(),
    })
    .optional(),
});

export const AiRecommendationSchema = z.object({
  userIntentSummary: z.string().min(1),
  recommendations: z
    .array(
      z.object({
        benefitId: z.string().min(1),
        title: z.string().min(1),
        category: z.string().min(1),
        reason: z.string().min(1),
        confidence: z.enum(["low", "medium", "high"]),
      })
    )
    .min(1)
    .max(5),
  missingInformation: z.array(z.string()),
  followUpQuestion: z.string().optional(),
});
