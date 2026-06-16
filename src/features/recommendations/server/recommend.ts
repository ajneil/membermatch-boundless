import { buildRecommendationPrompt } from "./prompt";
import { generateRecommendationCompletion } from "./provider";
import { groundRecommendation } from "./grounding";
import { AiRecommendationSchema } from "../schema";
import type {
  AiRecommendation,
  RecommendRequest,
  RecommendationResponse,
} from "../types";

// Raised when model output cannot be turned into a valid AiRecommendation after
// the content retry (bad JSON or failed Zod). The route maps this to a safe 502.
// Distinct from ProviderUnavailableError (capacity), which bubbles up unchanged.
export class RecommendationParseError extends Error {
  constructor(message = "Model output could not be validated") {
    super(message);
    this.name = "RecommendationParseError";
  }
}

// One provider call: JSON.parse and Zod validation are separate steps with
// separate failure modes, both surfaced as RecommendationParseError so the
// caller can decide whether to retry.
async function generateValidated(
  prompt: string,
  signal?: AbortSignal
): Promise<AiRecommendation> {
  const raw = await generateRecommendationCompletion({ prompt, signal });

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new RecommendationParseError("Model output was not valid JSON");
  }

  const result = AiRecommendationSchema.safeParse(parsed);
  if (!result.success) {
    throw new RecommendationParseError("Model output failed schema validation");
  }
  return result.data;
}

// High-level pipeline the route calls: build -> call -> parse -> validate ->
// ground. Keeps the route handler thin. On a content failure (bad JSON / Zod) it
// retries exactly once; provider/capacity errors are not retried here (the
// provider tier already backs off and fails over).
export async function recommend(
  input: RecommendRequest,
  opts: { signal?: AbortSignal } = {}
): Promise<RecommendationResponse> {
  const prompt = buildRecommendationPrompt(input);

  let ai: AiRecommendation;
  try {
    ai = await generateValidated(prompt, opts.signal);
  } catch (err) {
    if (!(err instanceof RecommendationParseError)) throw err;
    ai = await generateValidated(prompt, opts.signal); // retry once, then bubble up
  }

  return groundRecommendation(ai);
}
