"use client";

import { useState, type ReactNode } from "react";
import { isAuthDisabled } from "@/lib/auth/firebase-client";
import { useAuth } from "@/lib/auth/useAuth";

/**
 * Gates the recommendation experience behind lightweight Firebase Auth.
 *
 * - When NEXT_PUBLIC_AUTH_DISABLED === "true" (the credential-free mock demo):
 *   render children directly. Firebase is never initialised.
 * - Otherwise: show a spinner while resolving auth, a sign-in screen when there
 *   is no member, or the children plus a small signed-in indicator once in.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  // Hook is always called (rules of hooks); it short-circuits when disabled.
  const { user, loading, signIn, signOut } = useAuth();

  if (isAuthDisabled) {
    return <>{children}</>;
  }

  if (loading) {
    return <AuthLoading />;
  }

  if (!user) {
    return <SignIn onSignIn={signIn} />;
  }

  return (
    <>
      <SignedInBar
        label={user.displayName ?? user.email ?? "your account"}
        onSignOut={signOut}
      />
      {children}
    </>
  );
}

function AuthLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-surface p-10"
    >
      <span
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-surface-soft border-t-primary"
      />
      <span className="font-medium text-secondary">Checking your sign-in…</span>
    </div>
  );
}

function SignIn({ onSignIn }: { onSignIn: () => Promise<void> }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setSubmitting(true);
    setError(null);
    try {
      await onSignIn();
    } catch {
      // Never surface raw provider errors; the popup may also be closed/cancelled.
      setError("Sorry, we couldn't sign you in just now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
      <h2 className="text-xl font-semibold text-secondary">
        Sign in to get started
      </h2>
      <p className="mt-2 text-ink">
        Sign in to tell us what you&apos;re looking for and see benefits matched
        to you. We only use this to personalise your recommendations.
      </p>

      <button
        type="button"
        onClick={handleSignIn}
        disabled={submitting}
        aria-disabled={submitting}
        className="mt-6 inline-flex items-center justify-center rounded-pill bg-primary px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Signing you in…" : "Sign in with Google"}
      </button>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SignedInBar({
  label,
  onSignOut,
}: {
  label: string;
  onSignOut: () => Promise<void>;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
      <span className="text-sm text-muted">
        Signed in as <span className="font-semibold text-secondary">{label}</span>
      </span>
      <button
        type="button"
        onClick={onSignOut}
        className="rounded-pill border border-secondary px-4 py-1.5 text-sm font-semibold text-secondary transition-colors hover:bg-surface-soft"
      >
        Sign out
      </button>
    </div>
  );
}
