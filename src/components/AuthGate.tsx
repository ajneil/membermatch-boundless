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

  // Escape hatch back to a clean slate: sign out, clear web storage, then hard
  // reload to the root. Useful when a sign-in attempt leaves the app in an odd
  // state (e.g. iOS Safari cross-domain auth quirks). It cannot affect Firebase's
  // own auth-handler page on firebaseapp.com — that's a different origin.
  async function resetApp() {
    try {
      await signOut();
    } catch {
      // Best effort — reset should proceed even if sign-out fails.
    }
    try {
      window.sessionStorage.clear();
      window.localStorage.clear();
    } catch {
      // Storage can be unavailable (private mode); ignore and reload anyway.
    }
    window.location.assign("/");
  }

  if (isAuthDisabled) {
    return <>{children}</>;
  }

  if (loading) {
    return <AuthLoading />;
  }

  if (!user) {
    return <SignIn onSignIn={signIn} onReset={resetApp} />;
  }

  return (
    <>
      <SignedInBar
        label={user.displayName ?? user.email ?? "your account"}
        onSignOut={signOut}
        onReset={resetApp}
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

function SignIn({
  onSignIn,
  onReset,
}: {
  onSignIn: () => Promise<void>;
  onReset: () => void;
}) {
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
        className="mt-6 inline-flex items-center justify-center rounded-pill bg-primary px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Signing you in…" : "Sign in with Google"}
      </button>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-error">
          {error}
        </p>
      ) : null}

      <p className="mt-6 text-sm text-muted">
        Stuck or seeing an error?{" "}
        <button
          type="button"
          onClick={onReset}
          className="rounded-sm font-semibold text-link underline underline-offset-2 hover:text-link/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
        >
          Start over
        </button>
      </p>
    </div>
  );
}

function SignedInBar({
  label,
  onSignOut,
  onReset,
}: {
  label: string;
  onSignOut: () => Promise<void>;
  onReset: () => void;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
      <span className="text-sm text-secondary">
        Signed in as <span className="font-semibold text-secondary">{label}</span>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="rounded-pill px-4 py-1.5 text-sm font-semibold text-muted transition-colors hover:bg-surface-soft hover:text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
        >
          Start over
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-pill border border-secondary px-4 py-1.5 text-sm font-semibold text-secondary transition-colors hover:bg-surface-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
