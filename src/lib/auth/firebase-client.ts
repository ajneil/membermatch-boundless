"use client";

// Client-side Firebase Auth bootstrap. Guarded so it is NEVER initialised when
// auth is disabled (the credential-free mock demo): getFirebaseAuth() returns
// null and nothing reaches initializeApp(), so the app runs with no Firebase
// project and no NEXT_PUBLIC_FIREBASE_* env vars present.
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

// Public flag (mirrors the server's mock auth bypass). The client can't read the
// server-only AI_PROVIDER, so this NEXT_PUBLIC flag decides whether to gate.
export const isAuthDisabled =
  process.env.NEXT_PUBLIC_AUTH_DISABLED === "true";

let authInstance: Auth | null = null;

/**
 * Lazily construct (once) and return the Auth instance, or null when auth is
 * disabled. Throws a clear error only when auth is ENABLED but the client config
 * is missing — never when disabled.
 */
export function getFirebaseAuth(): Auth | null {
  if (isAuthDisabled) return null;
  if (authInstance) return authInstance;

  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (!config.apiKey || !config.authDomain || !config.projectId) {
    throw new Error(
      "Firebase client config is missing required NEXT_PUBLIC_FIREBASE_* env vars.",
    );
  }

  const app: FirebaseApp = getApps().length ? getApp() : initializeApp(config);
  authInstance = getAuth(app);
  return authInstance;
}

/**
 * Current member's Firebase ID token, or null when there is no signed-in user or
 * auth is disabled. Non-hook so the client API layer can call it directly.
 */
export async function getIdToken(): Promise<string | null> {
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  return user ? user.getIdToken() : null;
}
