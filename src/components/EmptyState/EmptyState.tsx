import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  message: string;
  /** Optional call to action, e.g. a "Try another request" button. */
  action?: ReactNode;
};

/**
 * Calm, reassuring panel for "nothing to show yet" situations. Announced via
 * role="status" so assistive tech hears it when it replaces a loading state.
 */
export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-border bg-surface p-6 text-center sm:p-8"
    >
      <h2 className="text-lg font-semibold text-secondary">{title}</h2>
      <p className="mx-auto mt-2 max-w-prose text-ink">{message}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
