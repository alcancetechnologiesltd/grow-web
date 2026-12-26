"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { hasSignedInCookie } from "../../lib/auth-cookie";
import { setAnalyticsUser } from "../analytics/eventTracking";

interface AuthContextType {
  showLoginModal: boolean;
  showSignupModal: boolean;
  showForgotPasswordModal: boolean;
  showEmailVerificationModal: boolean;
  verificationEmail: string;
  /**
   * Whether a session probably exists (the server's `signedIn=1` cookie, or
   * a sign-in on this page). The login token itself is httpOnly: page
   * scripts never see it, and /api calls carry it automatically.
   */
  signedIn: boolean;
  user: any | null;
  /** True once the stored session has been read on the client. */
  authReady: boolean;
  openLogin: () => void;
  openSignup: () => void;
  openForgotPassword: () => void;
  openEmailVerification: (email: string) => void;
  login: (user?: any) => void;
  logout: () => Promise<void>;
  isLoggingOut: boolean;
  closeModals: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  /**
   * `AuthProvider` — provides modal visibility and authentication-related UI state.
   * Use `useAuth` hook to access modal controls and state throughout the app.
   *
   * @param props - { children: ReactNode }
   * @returns {JSX.Element} The context provider wrapping children.
   */
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showEmailVerificationModal, setShowEmailVerificationModal] =
    useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  // Start signed out on both server and client so the first client render
  // matches the server HTML; the stored session is read after mount.
  // `authReady` turns true once it has been read: until then, don't treat
  // `signedIn: false` as "signed out" (no redirects, no sign-in buttons).
  const [signedIn, setSignedIn] = useState(false);
  const [user, setUser] = useState<any | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const clearLocalSession = () => {
    setSignedIn(false);
    setUser(null);
    try {
      localStorage.removeItem("grow_auth");
    } catch {
      // ignore
    }
  };

  const storeUser = (u: any | null) => {
    try {
      localStorage.setItem("grow_auth", JSON.stringify({ user: u || null }));
    } catch (e) {
      console.warn("Failed to persist auth", e);
    }
  };

  // Load (or refresh) the profile from the server. The httpOnly cookie goes
  // with the request; a 401 means there is no session any more.
  const refreshProfile = () => {
    let cancelled = false;
    fetch("/api/users/me", { cache: "no-store" })
      .then((res) => {
        if (cancelled) return null;
        if (res.status === 401) {
          clearLocalSession();
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((me) => {
        if (cancelled || !me) return;
        // grow-be answers { user: {...} }
        const profile = me?.user ?? me?.data ?? me;
        setSignedIn(true);
        setUser(profile);
        storeUser(profile);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  };

  useEffect(() => {
    let storedUser: any | null = null;
    let legacyToken = false;
    try {
      const stored = localStorage.getItem("grow_auth");
      const parsed = stored ? JSON.parse(stored) : null;
      storedUser = parsed?.user || null;
      // Older versions kept the login token here too: drop it.
      if (parsed && "token" in parsed) {
        legacyToken = true;
        localStorage.setItem("grow_auth", JSON.stringify({ user: storedUser }));
      }
    } catch (e) {
      console.warn("Failed to read auth from storage", e);
    }
    const hinted = hasSignedInCookie();
    if (!hinted) {
      storedUser = null;
      try {
        localStorage.removeItem("grow_auth");
      } catch {
        // ignore
      }
    }
    setSignedIn(hinted);
    setUser(storedUser);
    setAuthReady(true);
    // Refresh the profile from the server. A browser that signed in before
    // the token moved to httpOnly cookies may not have the hint yet: ask
    // once, and the server decides.
    if (hinted || legacyToken) return refreshProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (newUser?: any) => {
    setSignedIn(true);
    if (newUser) {
      setUser(newUser);
      storeUser(newUser);
    } else {
      // Signed in without a profile in the response: load it.
      refreshProfile();
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    // The server clears the session cookies (signs out of hub and LMS);
    // ignore failures but still clear local state.
    try {
      await fetch(`/api/auth/logout`, { method: "POST" });
    } catch (e) {
      console.warn("Logout request failed", e);
    }

    clearLocalSession();
    setIsLoggingOut(false);
  };

  const openLogin = () => {
    setShowSignupModal(false);
    setShowForgotPasswordModal(false);
    setShowEmailVerificationModal(false);
    setShowLoginModal(true);
  };

  const openSignup = () => {
    setShowLoginModal(false);
    setShowForgotPasswordModal(false);
    setShowEmailVerificationModal(false);
    setShowSignupModal(true);
  };

  const openForgotPassword = () => {
    setShowLoginModal(false);
    setShowSignupModal(false);
    setShowEmailVerificationModal(false);
    setShowForgotPasswordModal(true);
  };

  const openEmailVerification = (email: string) => {
    setShowLoginModal(false);
    setShowSignupModal(false);
    setShowForgotPasswordModal(false);
    setVerificationEmail(email);
    setShowEmailVerificationModal(true);
  };

  const closeModals = () => {
    setShowLoginModal(false);
    setShowSignupModal(false);
    setShowForgotPasswordModal(false);
    setShowEmailVerificationModal(false);
    setVerificationEmail("");
  };

  // Analytics: tie hits to the signed-in account (id and role only), and
  // again when the visitor accepts analytics later in the session.
  useEffect(() => {
    const apply = () => {
      const u = user?.user ?? user;
      setAnalyticsUser(signedIn && u?.id ? { id: u.id, role: u.role } : null);
    };
    apply();
    window.addEventListener("ga_consent_change", apply);
    return () => window.removeEventListener("ga_consent_change", apply);
  }, [signedIn, user]);

  // A same-origin API call made while signed in got a 401 (see
  // Providers): the session is gone. Clear it, and on protected pages go to
  // sign in (detail.redirectTo, already pointing back to this page).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (e: CustomEvent) => {
      const detail = (e.detail || {}) as { redirectTo?: string };

      // The server has already cleared the session cookies.
      clearLocalSession();

      if (detail.redirectTo) {
        // replace: Back should not return to the page that failed
        window.location.replace(detail.redirectTo);
      }
    };

    window.addEventListener("auth:unauthorized", handler as EventListener);
    return () => {
      window.removeEventListener("auth:unauthorized", handler as EventListener);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        showLoginModal,
        showSignupModal,
        showForgotPasswordModal,
        showEmailVerificationModal,
        verificationEmail,
        signedIn,
        user,
        authReady,
        openLogin,
        openSignup,
        openForgotPassword,
        openEmailVerification,
        login,
        logout,
        isLoggingOut,
        closeModals,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  /**
   * `useAuth` — convenience hook to access authentication UI state from context.
   * Throws if used outside `AuthProvider`.
   *
   * @returns {AuthContextType} The auth context value.
   */
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
