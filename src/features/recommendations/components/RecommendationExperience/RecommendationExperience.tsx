"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import {
  fetchRecommendations,
  RecommendationError,
  type RecommendationFailureKind,
} from "../../api/recommend";
import type { RecommendationResponse, RecommendRequest } from "../../types";
import { LoadingState } from "../LoadingState";
import { RecommendationForm } from "../RecommendationForm";
import { RecommendationResults } from "../RecommendationResults";

type Status = "idle" | "loading" | "success" | "empty" | "error";

// Friendly, member-facing copy for each failure kind. No provider internals,
// status codes, or stack traces ever reach the UI.
const ERROR_COPY: Record<RecommendationFailureKind, string> = {
  unauthorized:
    "Please sign in again to get recommendations, then retry your request.",
  "rate-limit":
    "You've made several requests in a short time. Please wait a moment and try again.",
  "invalid-request":
    "We couldn't read that request. Try rephrasing what you're looking for.",
  unavailable:
    "Sorry, we couldn't create recommendations just now. Please try again in a moment.",
  network:
    "We couldn't reach the service. Please check your connection and try again.",
};

/**
 * Client-side orchestrator for the recommendation flow. Holds form/async state
 * in local React state (no global store needed) and renders exactly one of the
 * async states beneath the form: loading, error, empty, or results.
 */
export function RecommendationExperience() {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<RecommendRequest | null>(null);
  const asyncRegionRef = useRef<HTMLDivElement>(null);

  // After submit, the async state (spinner, then results) renders below the
  // form. For an older, non-technical audience it's easy to miss — so we bring
  // the region into view whenever the status reaches an async state. Honour
  // prefers-reduced-motion by skipping the smooth-scroll animation.
  useEffect(() => {
    if (status === "idle") return;
    const region = asyncRegionRef.current;
    if (!region) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    region.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [status]);

  async function runRecommendation(values: RecommendRequest) {
    setStatus("loading");
    setResult(null);
    setErrorMessage(null);
    setLastRequest(values);

    try {
      const data = await fetchRecommendations(values);
      if (data.recommendations.length === 0) {
        setStatus("empty");
        return;
      }
      setResult(data);
      setStatus("success");
    } catch (error) {
      const kind =
        error instanceof RecommendationError ? error.kind : "unavailable";
      setErrorMessage(ERROR_COPY[kind]);
      setStatus("error");
    }
  }

  // Re-run the recommendation with the member's follow-up answer appended to
  // their original request, preserving the member context they supplied.
  function handleRefine(answer: string) {
    if (!lastRequest) return;
    runRecommendation({
      request: `${lastRequest.request}\n\nFollow-up: ${answer}`,
      memberContext: lastRequest.memberContext,
    });
  }

  return (
    <div className="space-y-8">
      <RecommendationForm
        onSubmit={runRecommendation}
        isLoading={status === "loading"}
      />

      <div ref={asyncRegionRef} className="space-y-8">
        {status === "loading" ? <LoadingState /> : null}

        {status === "error" && errorMessage ? (
          <ErrorMessage
            message={errorMessage}
            onRetry={
              lastRequest ? () => runRecommendation(lastRequest) : undefined
            }
          />
        ) : null}

        {status === "empty" ? (
          <EmptyState
            title="No strong matches yet"
            message="We couldn't find a strong match from the current catalogue. Try adding a little more detail, such as your location, interests, or who the activity is for."
          />
        ) : null}

        {status === "success" && result ? (
          <RecommendationResults result={result} onRefine={handleRefine} />
        ) : null}
      </div>
    </div>
  );
}
