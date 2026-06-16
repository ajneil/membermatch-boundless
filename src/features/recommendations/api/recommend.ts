import { RecommendationResponseSchema } from "../schema";
import type { RecommendationResponse, RecommendRequest } from "../types";

// Client-side fetch to the recommendation endpoint. The API route (built in
// parallel) owns auth, rate-limiting, the provider call, Zod validation, and
// grounding. This layer only translates HTTP outcomes into a small, typed set of
// failure kinds the UI can phrase for the member — it never surfaces provider
// internals or raw error text.

export type RecommendationFailureKind =
  | "unauthorized" // 401
  | "rate-limit" // 429
  | "invalid-request" // 400
  | "unavailable" // 5xx / provider failure
  | "network"; // request never completed

export class RecommendationError extends Error {
  constructor(public readonly kind: RecommendationFailureKind) {
    super(kind);
    this.name = "RecommendationError";
  }
}

function kindForStatus(status: number): RecommendationFailureKind {
  if (status === 401) return "unauthorized";
  if (status === 429) return "rate-limit";
  if (status === 400) return "invalid-request";
  return "unavailable";
}

/**
 * POST a recommendation request and return the grounded result.
 *
 * Validates the 200 body against RecommendationResponseSchema, which allows an
 * empty `recommendations` array — the legitimate empty-state payload when
 * grounding removes every match. The UI branches on that length. (This is the
 * response schema, not the stricter AI-output schema which requires ≥1 item.)
 */
export async function fetchRecommendations(
  input: RecommendRequest,
  signal?: AbortSignal,
): Promise<RecommendationResponse> {
  let response: Response;
  try {
    response = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal,
    });
  } catch {
    // Network failure, CORS, or an aborted request all land here.
    throw new RecommendationError("network");
  }

  if (!response.ok) {
    throw new RecommendationError(kindForStatus(response.status));
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new RecommendationError("unavailable");
  }

  const parsed = RecommendationResponseSchema.safeParse(body);
  if (!parsed.success) {
    throw new RecommendationError("unavailable");
  }
  return parsed.data;
}
