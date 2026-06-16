import type { RecommendationResponse } from "../../types";
import { BenefitCard } from "../BenefitCard";

type RecommendationResultsProps = {
  result: RecommendationResponse;
};

/**
 * Renders a successful, grounded recommendation result: the member's intent as
 * the app understood it, the matched benefit cards, what extra detail would
 * help, and a follow-up question. All model-authored text is rendered as plain
 * React children — never via dangerouslySetInnerHTML or a markdown renderer.
 */
export function RecommendationResults({ result }: RecommendationResultsProps) {
  return (
    <section aria-label="Your recommendations" className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface-soft p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Based on the details you shared
        </p>
        <p className="mt-1 text-ink">{result.userIntentSummary}</p>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-secondary">
          Here are a few benefits that may suit you
        </h2>
        <div className="mt-4 grid gap-4">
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
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink">
            {result.missingInformation.map((info, index) => (
              <li key={index}>{info}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {result.followUpQuestion ? (
        <div className="rounded-2xl border border-link/25 bg-surface p-5 sm:p-6">
          <h3 className="text-base font-semibold text-link">One quick question</h3>
          <p className="mt-1 text-ink">{result.followUpQuestion}</p>
        </div>
      ) : null}

      <p className="text-sm text-muted">
        These suggestions are generated from a small demo catalogue and should be
        treated as a prototype, not live membership advice.
      </p>
    </section>
  );
}
