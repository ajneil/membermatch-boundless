import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

// AuthGate reads `isAuthDisabled` (a module constant) and the `useAuth` hook.
// We mock both per test and dynamically import the component so each case gets a
// fresh module graph — and so real Firebase is never constructed.
type GateOptions = {
  disabled: boolean;
  user: { email?: string; displayName?: string } | null;
  loading: boolean;
};

async function renderGate({ disabled, user, loading }: GateOptions) {
  vi.resetModules();
  vi.doMock("@/lib/auth/firebase-client", () => ({
    isAuthDisabled: disabled,
    getIdToken: vi.fn(),
    getFirebaseAuth: vi.fn(),
  }));
  vi.doMock("@/lib/auth/useAuth", () => ({
    useAuth: () => ({
      user,
      loading,
      signIn: vi.fn(),
      signOut: vi.fn(),
      getIdToken: vi.fn(),
    }),
  }));
  const { AuthGate } = await import("./AuthGate");
  return render(
    <AuthGate>
      <div>protected content</div>
    </AuthGate>,
  );
}

afterEach(() => {
  cleanup();
  vi.resetModules();
  vi.clearAllMocks();
});

describe("AuthGate", () => {
  it("renders children directly when auth is disabled", async () => {
    await renderGate({ disabled: true, user: null, loading: false });
    expect(screen.getByText("protected content")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /sign in/i }),
    ).not.toBeInTheDocument();
  });

  it("shows the sign-in screen when there is no signed-in user", async () => {
    await renderGate({ disabled: false, user: null, loading: false });
    expect(
      screen.getByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText("protected content")).not.toBeInTheDocument();
  });

  it("renders children and a sign-out control when a user is signed in", async () => {
    await renderGate({
      disabled: false,
      user: { email: "member@example.com" },
      loading: false,
    });
    expect(screen.getByText("protected content")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign out/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /start over/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/member@example.com/)).toBeInTheDocument();
  });

  it("offers a Start over recovery control on the sign-in screen", async () => {
    await renderGate({ disabled: false, user: null, loading: false });
    expect(
      screen.getByRole("button", { name: /start over/i }),
    ).toBeInTheDocument();
  });
});
