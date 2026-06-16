type ErrorMessageProps = {
  /** Friendly, member-facing copy. Never pass raw provider/error internals. */
  message: string;
  /** Optional retry handler — renders a pill action when provided. */
  onRetry?: () => void;
};

/**
 * Calm, practical error panel. Uses role="alert" so it is announced immediately.
 * The colour is reinforced with an icon and text so status is never colour-only.
 */
export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-error/30 bg-surface p-6 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-error text-sm font-bold text-white"
        >
          !
        </span>
        <div>
          <h2 className="text-base font-semibold text-error">
            Something went wrong
          </h2>
          <p className="mt-1 text-ink">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center rounded-pill border border-secondary px-5 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-surface-soft"
            >
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
