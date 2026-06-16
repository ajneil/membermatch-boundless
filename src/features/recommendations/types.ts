import { z } from "zod";
import { RecommendRequestSchema, AiRecommendationSchema } from "./schema";

export type RecommendRequest = z.infer<typeof RecommendRequestSchema>;
export type AiRecommendation = z.infer<typeof AiRecommendationSchema>;
export type AiRecommendationItem = AiRecommendation["recommendations"][number];
export type Confidence = AiRecommendationItem["confidence"];
