"use client";

import { useId, useState } from "react";
import type { Confidence, GroundedRecommendationItem } from "../../types";

type BenefitCardProps = {
  item: GroundedRecommendationItem;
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

// Decorative, category-keyed glyphs give each card a visual anchor without
// faking photography (no real image pipeline exists). The tile is purely
// decorative and marked aria-hidden, so the emoji is never announced. Keys
// mirror the catalogue's BenefitCategory union; an unexpected value falls back
// to a generic glyph rather than crashing.
const CATEGORY_GLYPH: Record<string, string> = {
  "Days out": "🎟️",
  Travel: "✈️",
  "Food and drink": "🍽️",
  Wellbeing: "🧘",
  Community: "🤝",
  Motoring: "🚗",
  Family: "👪",
  Culture: "🎭",
};

const FALLBACK_GLYPH = "✨";

export function BenefitCard({ item }: BenefitCardProps) {
  const confidence = CONFIDENCE_PRESENTATION[item.confidence];
  const glyph = CATEGORY_GLYPH[item.category] ?? FALLBACK_GLYPH;
  const [showDetail, setShowDetail] = useState(false);
  const detailId = useId();

  return (
    <article className="flex gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div
        aria-hidden="true"
        className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-surface-soft text-2xl text-secondary"
      >
        {glyph}
      </div>

      <div className="min-w-0 flex-1">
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

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setShowDetail((open) => !open)}
          aria-expanded={showDetail}
          aria-controls={detailId}
          className="rounded-sm text-sm font-semibold text-link underline underline-offset-2 transition-colors hover:text-link/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
        >
          {showDetail ? "Hide detail" : "More detail"}
        </button>
        {showDetail ? (
          <p id={detailId} className="mt-2 text-sm text-secondary">
            {item.description}
          </p>
        ) : null}
      </div>
      </div>
    </article>
  );
}
