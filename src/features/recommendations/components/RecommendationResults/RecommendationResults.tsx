"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { RecommendationResponse } from "../../types";
import { BenefitCard } from "../BenefitCard";

type RecommendationResultsProps = {
  result: RecommendationResponse;
  /**
   * Called when the member answers the follow-up question. The parent appends
   * the answer to the original request and re-runs the recommendation flow.
   */
  onRefine?: (answer: string) => void;
  isLoading?: boolean;
};

/**
 * Renders a successful, grounded recommendation result: the member's intent as
 * the app understood it, the matched benefit cards, what extra detail would
 * help, and a follow-up question. All model-authored text is rendered as plain
 * React children — never via dangerouslySetInnerHTML or a markdown renderer.
 */
export function RecommendationResults({
  result,
  onRefine,
  isLoading = false,
}: RecommendationResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const answerInputRef = useRef<HTMLInputElement>(null);
  const [answer, setAnswer] = useState("");
  const answerId = useId();

  // Clicking a "what would help" chip pre-fills the follow-up answer and moves
  // focus to the input, so a member can edit and submit via the existing refine
  // flow rather than re-typing the suggestion themselves.
  function prefillAnswer(suggestion: string) {
    setAnswer(suggestion);
    answerInputRef.current?.focus();
  }

  // Move keyboard/screen-reader focus to the results heading when they appear,
  // so a non-technical member is taken straight to the matches rather than
  // having to find them. The ring is focus-visible only, so mouse users don't
  // see an outline but keyboard users do.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  function handleRefine(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = answer.trim();
    if (!trimmed || isLoading) return;
    onRefine?.(trimmed);
    setAnswer("");
  }

  const refineDisabled = isLoading || answer.trim().length === 0;

  return (
    <section aria-label="Your recommendations" className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface-soft p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Based on the details you shared
        </p>
        <p className="mt-1 text-ink">{result.userIntentSummary}</p>
      </div>

      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold text-secondary outline-none focus-visible:rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
        >
          Here are a few benefits that may suit you
        </h2>
        <p className="mt-1 text-sm text-muted">
          Confidence shows how closely each benefit matches what you described.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {result.recommendations.map((item) => (
            <BenefitCard key={item.benefitId} item={item} />
          ))}
        </div>
      </div>

      {result.missingInformation.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="text-base font-semibold text-secondary">
            What would help us improve this?
          </h3>
          <p className="mt-1 text-sm text-muted">
            Tap one to answer it below, then refine your matches.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {result.missingInformation.map((info, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => prefillAnswer(info)}
                  className="rounded-pill border border-border bg-surface px-4 py-2 text-left text-sm text-ink transition-colors hover:bg-surface-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                >
                  {info}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {result.followUpQuestion ? (
        <div className="rounded-2xl border border-link/25 bg-surface p-5 sm:p-6">
          <h3 className="text-base font-semibold text-link">One quick question</h3>
          <label htmlFor={answerId} className="mt-1 block text-ink">
            {result.followUpQuestion}
          </label>
          {onRefine ? (
            <form
              onSubmit={handleRefine}
              className="mt-3 flex flex-col gap-3 sm:flex-row"
            >
              <input
                id={answerId}
                ref={answerInputRef}
                type="text"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                maxLength={1000}
                placeholder="Type your answer here…"
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-ink placeholder:text-muted focus:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              />
              <button
                type="submit"
                disabled={refineDisabled}
                aria-disabled={refineDisabled}
                className="inline-flex flex-none items-center justify-center rounded-pill bg-primary px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link disabled:cursor-not-allowed disabled:opacity-60"
              >
                Refine my matches
              </button>
            </form>
          ) : null}
        </div>
      ) : null}

      <p className="text-sm text-muted">
        These suggestions are generated from a small demo catalogue and should be
        treated as a prototype, not live membership advice.
      </p>
    </section>
  );
}
