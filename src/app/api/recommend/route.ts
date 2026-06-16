import { RecommendRequestSchema, RecommendationResponseSchema } from "@/features/recommendations/schema";
import { recommend, RecommendationParseError } from "@/features/recommendations/server/recommend";
import { ProviderUnavailableError } from "@/features/recommendations/server/provider";
import { verifyRequestToken, AuthError } from "@/lib/auth/verify-token";
import { rateLimit } from "@/lib/http/rate-limit";

// The only handler that imports the recommendations server layer. Pipeline:
// auth (bypass on mock) -> rate-limit -> validate -> recommend (timeout) -> ground
// -> validated 200 body. Every non-2xx response is the { error: string } envelope
// with a safe message — never raw model text or provider internals.

export const runtime = "nodejs";

function jsonError(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

function isMockMode(): boolean {
  return (process.env.AI_PROVIDER ?? "live").toLowerCase() === "mock";
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || "anonymous";
}

function rateLimitOptions() {
  const limit = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 20);
  return { limit: Number.isFinite(limit) && limit > 0 ? limit : 20, windowMs: 60_000 };
}

export async function POST(req: Request): Promise<Response> {
  try {
    // 1. Auth — verify the Firebase ID token, unless running in mock mode.
    let rateKey: string;
    if (isMockMode()) {
      rateKey = `ip:${clientIp(req)}`;
    } else {
      try {
        const uid = await verifyRequestToken(req.headers.get("authorization"));
        rateKey = `uid:${uid}`;
      } catch (err) {
        if (err instanceof AuthError) {
          return jsonError(401, "Please sign in to get recommendations.");
        }
        throw err;
      }
    }

    // 2. Rate limit.
    if (!rateLimit(rateKey, rateLimitOptions()).allowed) {
      return jsonError(429, "You're sending requests too quickly. Please wait a moment and try again.");
    }

    // 3. Parse + validate the request body.
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return jsonError(400, "Your request could not be read. Please try again.");
    }
    const parsed = RecommendRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError(400, "Please describe what you're looking for in a little more detail.");
    }

    // 4. Run the pipeline with a timeout so a hung provider can't hang the route.
    const controller = new AbortController();
    const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS ?? 10_000);
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const result = await recommend(parsed.data, { signal: controller.signal });

      // 5. Defensive re-validation of the outbound body (0–5 recs; empty is valid).
      const safe = RecommendationResponseSchema.safeParse(result);
      if (!safe.success) {
        return jsonError(502, "We couldn't prepare recommendations just now. Please try again.");
      }
      // Empty recommendations is a legitimate 200 empty-state, not an error.
      return Response.json(safe.data, { status: 200 });
    } catch (err) {
      if (
        err instanceof ProviderUnavailableError ||
        err instanceof RecommendationParseError ||
        controller.signal.aborted
      ) {
        return jsonError(502, "The recommendation service is temporarily unavailable. Please try again shortly.");
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // 6. Anything unexpected — generic message, no internals.
    return jsonError(500, "Something went wrong. Please try again.");
  }
}
