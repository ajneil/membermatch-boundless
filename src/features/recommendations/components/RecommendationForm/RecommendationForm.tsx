"use client";

import { useId, useState } from "react";
import type { RecommendRequest } from "../../types";

type LifeStage = NonNullable<
  NonNullable<RecommendRequest["memberContext"]>["lifeStage"]
>;

type RecommendationFormProps = {
  onSubmit: (values: RecommendRequest) => void;
  isLoading: boolean;
};

// Mirrors the schema's request bounds so client-side validation matches the
// server contract (schema.ts: request 10–1000 chars).
const MIN_REQUEST_LENGTH = 10;
const MAX_REQUEST_LENGTH = 1000;

// Friendly labels for the schema's lifeStage enum. Kept here (not imported from
// the server catalogue) to respect the client/server import boundary.
const LIFE_STAGE_OPTIONS: { value: LifeStage; label: string }[] = [
  { value: "working", label: "Working" },
  { value: "retired", label: "Retired" },
  { value: "family", label: "Family" },
  { value: "carer", label: "Carer" },
  { value: "flexible", label: "Prefer not to say" },
];

// Curated free-text interests. These are hints for the model, not catalogue
// categories, so a plain string list is intentional.
const INTEREST_OPTIONS = [
  "Days out",
  "Travel",
  "Food & drink",
  "Wellbeing",
  "Community",
  "Motoring",
  "Family activities",
  "Culture",
] as const;

export function RecommendationForm({
  onSubmit,
  isLoading,
}: RecommendationFormProps) {
  const [request, setRequest] = useState("");
  const [lifeStage, setLifeStage] = useState<LifeStage | "">("");
  const [interests, setInterests] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);

  const requestId = useId();
  const helperId = useId();
  const errorId = useId();
  const lifeStageId = useId();
  const locationId = useId();

  function toggleInterest(interest: string) {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((i) => i !== interest)
        : [...current, interest],
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const trimmed = request.trim();
    if (trimmed.length < MIN_REQUEST_LENGTH) {
      setError(
        `Please add a little more detail — at least ${MIN_REQUEST_LENGTH} characters so we can find a good match.`,
      );
      return;
    }
    setError(null);

    const memberContext: NonNullable<RecommendRequest["memberContext"]> = {};
    if (lifeStage) memberContext.lifeStage = lifeStage;
    if (interests.length) memberContext.interests = interests;
    if (location.trim()) memberContext.location = location.trim();

    onSubmit({
      request: trimmed,
      memberContext:
        Object.keys(memberContext).length > 0 ? memberContext : undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <div>
        <label
          htmlFor={requestId}
          className="block text-base font-semibold text-secondary"
        >
          What are you looking for?
        </label>
        <p id={helperId} className="mt-1 text-sm text-muted">
          Describe what you&apos;d like to get out of your membership — for
          example, family days out, travel savings, social events, or wellbeing
          support.
        </p>
        <textarea
          id={requestId}
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          rows={4}
          maxLength={MAX_REQUEST_LENGTH}
          aria-describedby={error ? `${helperId} ${errorId}` : helperId}
          aria-invalid={error ? true : undefined}
          placeholder="I'm retired and looking for local social activities near Brighton."
          className="mt-3 w-full rounded-xl border border-border bg-surface px-4 py-3 text-ink placeholder:text-muted focus:border-secondary"
        />
        {error ? (
          <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-error">
            {error}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor={lifeStageId}
            className="block text-sm font-semibold text-secondary"
          >
            Life stage{" "}
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <select
            id={lifeStageId}
            value={lifeStage}
            onChange={(event) => setLifeStage(event.target.value as LifeStage | "")}
            className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-ink focus:border-secondary"
          >
            <option value="">No preference</option>
            {LIFE_STAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={locationId}
            className="block text-sm font-semibold text-secondary"
          >
            Location <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id={locationId}
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={100}
            placeholder="e.g. Brighton"
            className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-ink placeholder:text-muted focus:border-secondary"
          />
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-secondary">
          Interests <span className="font-normal text-muted">(optional)</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => {
            const checked = interests.includes(interest);
            return (
              <label
                key={interest}
                className={`cursor-pointer rounded-pill border px-4 py-2 text-sm transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link ${
                  checked
                    ? "border-secondary bg-surface-soft font-semibold text-secondary"
                    : "border-border bg-surface text-ink hover:bg-surface-muted"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleInterest(interest)}
                  className="sr-only"
                />
                {interest}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-8">
        <button
          type="submit"
          disabled={isLoading}
          aria-disabled={isLoading}
          className="inline-flex items-center justify-center rounded-pill bg-primary px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Finding your matches…" : "Find my matches"}
        </button>
      </div>
    </form>
  );
}
