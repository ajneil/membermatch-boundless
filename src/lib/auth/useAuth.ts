"use client";

import { useCallback, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, getIdToken, isAuthDisabled } from "./firebase-client";

export type UseAuthResult = {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
};

/**
 * Lightweight auth state hook: sign in (Google popup), sign out, current user,
 * and an ID-token getter. When auth is disabled it stays inert — no listener,
 * no Firebase init — so it is safe to call unconditionally.
 */
export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<User | null>(null);
  // When disabled there is nothing to wait for, so we are never "loading".
  const [loading, setLoading] = useState(!isAuthDisabled);

  useEffect(() => {
    if (isAuthDisabled) return;
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signInWithPopup(auth, new GoogleAuthProvider());
  }, []);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await firebaseSignOut(auth);
  }, []);

  return { user, loading, signIn, signOut, getIdToken };
}
