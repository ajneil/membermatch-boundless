import { generateMockCompletion } from "./provider.mock";
import { generateVertexCompletion } from "./provider.vertex";
import { generateGeminiCompletion } from "./provider.gemini";
import type { GenerateCompletionArgs } from "./provider.shared";

export type { GenerateCompletionArgs } from "./provider.shared";

// Thrown when the whole live failover chain is exhausted. The route maps this to
// a controlled 502 — provider internals never reach the client.
export class ProviderUnavailableError extends Error {
  constructor(message = "AI provider is unavailable") {
    super(message);
    this.name = "ProviderUnavailableError";
  }
}

function resolveProvider(): "mock" | "live" {
  return (process.env.AI_PROVIDER ?? "live").toLowerCase() === "mock"
    ? "mock"
    : "live";
}

function maxRetries(): number {
  const n = Number(process.env.AI_MAX_RETRIES ?? 3);
  return Number.isFinite(n) && n >= 0 ? n : 3;
}

// Capacity errors (503 / "model overloaded" / rate limit) are worth retrying on
// the same tier. Anything else (bad config, auth) fails fast to the next tier.
function isOverloadError(err: unknown): boolean {
  const status = (err as { status?: number; code?: number })?.status ??
    (err as { code?: number })?.code;
  if (status === 503 || status === 429) return true;
  const msg = String((err as Error)?.message ?? err).toLowerCase();
  return (
    msg.includes("overload") ||
    msg.includes("unavailable") ||
    msg.includes("503") ||
    msg.includes("resource exhausted")
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Exponential backoff with jitter, retrying only on overload. This is the
// capacity path — distinct from the single content retry (malformed JSON / Zod)
// that lives in recommend.ts.
async function withBackoff(
  fn: () => Promise<string>,
  retries: number
): Promise<string> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isOverloadError(err) || attempt === retries) throw err;
      const base = 250 * 2 ** attempt;
      await sleep(base + Math.random() * base);
    }
  }
  throw lastErr;
}

// The provider-independent entry point. Dispatches on AI_PROVIDER:
//  - mock: canned, schema-valid, credential-free response.
//  - live: Vertex (primary) with backoff -> Gemini (fallback) with backoff.
//          Only when both tiers are exhausted do we surface ProviderUnavailableError.
export async function generateRecommendationCompletion(
  args: GenerateCompletionArgs
): Promise<string> {
  if (resolveProvider() === "mock") {
    return generateMockCompletion();
  }

  const retries = maxRetries();
  try {
    return await withBackoff(() => generateVertexCompletion(args), retries);
  } catch (err) {
    // Vertex tier exhausted — fail over to the Gemini Developer API tier.
    // Server-only log; never reaches the client (route returns a generic 502).
    console.warn(`[provider] Vertex tier failed, failing over to Gemini: ${errMessage(err)}`);
  }
  try {
    return await withBackoff(() => generateGeminiCompletion(args), retries);
  } catch (err) {
    console.error(`[provider] Gemini fallback tier failed; chain exhausted: ${errMessage(err)}`);
    throw new ProviderUnavailableError();
  }
}

function errMessage(err: unknown): string {
  const status = (err as { status?: number; code?: number })?.status ??
    (err as { code?: number })?.code;
  const msg = (err as Error)?.message ?? String(err);
  return status ? `[${status}] ${msg}` : msg;
}
