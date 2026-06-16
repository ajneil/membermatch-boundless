import type { Confidence, RecommendationItem } from "../../types";

type BenefitCardProps = {
  item: RecommendationItem;
};

// Confidence is conveyed with words and a coloured dot, never colour alone, so
// it is readable for everyone (STYLE_GUIDE accessibility rules).
const CONFIDENCE_PRESENTATION: Record<
  Confidence,
  { label: string; dot: string; text: string }
> = {
  high: { label: "High confidence", dot: "bg-success", text: "text-success" },
  medium: { label: "Medium confidence", dot: "bg-warning", text: "text-warning" },
  low: { label: "Lower confidence", dot: "bg-secondary-light", text: "text-secondary-light" },
};

export function BenefitCard({ item }: BenefitCardProps) {
  const confidence = CONFIDENCE_PRESENTATION[item.confidence];

  return (
    <article className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-pill bg-surface-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-secondary">
            {item.category}
          </span>
          <h3 className="mt-2 text-lg font-semibold text-secondary">
            {item.title}
          </h3>
        </div>
        <span
          className={`inline-flex flex-none items-center gap-1.5 text-sm font-semibold ${confidence.text}`}
        >
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${confidence.dot}`}
          />
          {confidence.label}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Why this matched
        </p>
        <p className="mt-1 text-ink">{item.reason}</p>
      </div>
    </article>
  );
}
