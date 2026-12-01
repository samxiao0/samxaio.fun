import { useEffect, useState } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import {
  ALLOWED_ADMIN_EMAIL,
  auth,
  googleProvider,
  isAuthorizedEmail,
  isFirebaseConfigured,
} from "@/lib/firebase";

export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    getRedirectResult(auth).catch((err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to complete Google sign-in.";
      setAuthError(message);
    });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !isAuthorizedEmail(currentUser.email)) {
        await signOut(auth);
        setUser(null);
        setAuthError(
          `Access denied. Only ${ALLOWED_ADMIN_EMAIL} is permitted to sign in.`,
        );
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth) {
      setAuthError("Firebase config missing. Add VITE_FIREBASE_* environment variables.");
      return;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedEmail(result.user.email)) {
        await signOut(auth);
        setUser(null);
        setAuthError(
          `Unauthorized Google account (${result.user.email ?? "unknown"}). Only ${ALLOWED_ADMIN_EMAIL} is allowed.`,
        );
      }
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: string }).code)
          : "";
      if (code === "auth/popup-blocked") {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      const message = err instanceof Error ? err.message : "Failed to sign in with Google.";
      setAuthError(message);
    }
  };

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setAuthError(null);
  };

  return {
    user,
    isAuthenticated: Boolean(user && isAuthorizedEmail(user.email)),
    loading,
    authError,
    isConfigured: isFirebaseConfigured,
    signInWithGoogle,
    logout,
  };
}
