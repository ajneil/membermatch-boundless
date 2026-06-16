import { z } from "zod";
import {
  RecommendRequestSchema,
  AiRecommendationSchema,
  RecommendationResponseSchema,
  RecommendationItemSchema,
  GroundedRecommendationItemSchema,
} from "./schema";

export type RecommendRequest = z.infer<typeof RecommendRequestSchema>;
export type AiRecommendation = z.infer<typeof AiRecommendationSchema>;
export type RecommendationResponse = z.infer<typeof RecommendationResponseSchema>;
export type RecommendationItem = z.infer<typeof RecommendationItemSchema>;
export type GroundedRecommendationItem = z.infer<
  typeof GroundedRecommendationItemSchema
>;
export type Confidence = RecommendationItem["confidence"];
