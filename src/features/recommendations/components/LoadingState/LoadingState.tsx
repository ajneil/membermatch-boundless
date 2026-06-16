/**
 * Shown while a recommendation request is in flight. Copy sets expectations
 * without overselling the AI. role="status" + aria-live announce it to assistive
 * tech; the spinner is decorative (aria-hidden) so the text carries the meaning.
 */
export function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-6 sm:p-7"
    >
      <span
        aria-hidden="true"
        className="h-6 w-6 flex-none animate-spin rounded-full border-2 border-surface-soft border-t-primary"
      />
      <div>
        <p className="font-semibold text-secondary">Finding relevant benefits…</p>
        <p className="mt-1 text-sm text-muted">
          Matching your request to the catalogue and checking which options look
          most useful.
        </p>
      </div>
    </div>
  );
}
