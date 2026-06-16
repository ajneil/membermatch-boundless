import { z } from "zod";
import {
  RecommendRequestSchema,
  AiRecommendationSchema,
  RecommendationResponseSchema,
  RecommendationItemSchema,
} from "./schema";

export type RecommendRequest = z.infer<typeof RecommendRequestSchema>;
export type AiRecommendation = z.infer<typeof AiRecommendationSchema>;
export type RecommendationResponse = z.infer<typeof RecommendationResponseSchema>;
export type RecommendationItem = z.infer<typeof RecommendationItemSchema>;
export type Confidence = RecommendationItem["confidence"];
