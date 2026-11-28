"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import {
  clearAuthCookie,
  readAuthCookie,
  setAuthCookie,
  tokenExpired,
} from "../../lib/auth-cookie";
import { setAnalyticsUser } from "../analytics/eventTracking";

interface AuthContextType {
  showLoginModal: boolean;
  showSignupModal: boolean;
  showForgotPasswordModal: boolean;
  showEmailVerificationModal: boolean;
  verificationEmail: string;
  token: string | null;
  user: any | null;
  /** True once the stored session has been read on the client. */
  authReady: boolean;
  openLogin: () => void;
  openSignup: () => void;
  openForgotPassword: () => void;
  openEmailVerification: (email: string) => void;
  login: (token: string, user?: any) => void;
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
  // `authReady` turns true once it has been read: until then, don't treat a
  // missing token as "signed out" (no redirects, no sign-in buttons).
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let storedToken: string | null = null;
    let storedUser: any | null = null;
    try {
      const stored = localStorage.getItem("grow_auth");
      const parsed = stored ? JSON.parse(stored) : null;
      storedToken = parsed?.token || null;
      storedUser = parsed?.user || null;
    } catch (e) {
      console.warn("Failed to read auth from storage", e);
    }
    // Signed in on the other alcance.ng site (hub/LMS): use the shared cookie.
    if (!storedToken) storedToken = readAuthCookie();
    // An expired token is dropped here: keeping it would send people back
    // and forth between their dashboard and sign-in. (Revoked tokens are
    // caught by the server check before any redirect; see the sign-in page
    // and AppInitializationContext.)
    if (storedToken && tokenExpired(storedToken)) {
      storedToken = null;
      storedUser = null;
      try {
        localStorage.removeItem("grow_auth");
      } catch {
        // ignore
      }
      try {
        clearAuthCookie();
      } catch {
        // ignore
      }
    }
    setToken(storedToken);
    setUser(storedToken ? storedUser : null);
    setAuthReady(true);
  }, []);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const login = (newToken: string, newUser?: any) => {
    setToken(newToken);
    if (newUser) setUser(newUser);
    try {
      localStorage.setItem(
        "grow_auth",
        JSON.stringify({ token: newToken, user: newUser || null })
      );
      try {
        // Also set the cookie server routes forward to the API. It is shared
        // across *.alcance.ng so the LMS sees the same login.
        setAuthCookie(newToken);
      } catch (e) {
        // ignore cookie failures
      }
    } catch (e) {
      console.warn("Failed to persist auth", e);
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    // Attempt server-side logout; ignore failures but still clear local state
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/auth/logout`, {
        method: "POST",
        headers,
      });
    } catch (e) {
      console.warn("Logout request failed", e);
    }

    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem("grow_auth");
      try {
        // Clear the shared accessToken cookie (signs out of hub and LMS).
        clearAuthCookie();
      } catch (e) {
        // ignore
      }
    } catch (e) {
      console.warn("Failed to remove auth", e);
    }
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

  // Keep the shared cookie in sync (also upgrades older host-only cookies),
  // and load the profile when we only have a token (e.g. arriving on the LMS).
  useEffect(() => {
    if (!token) return;
    try {
      setAuthCookie(token);
    } catch {
      // ignore
    }
    if (user) return;
    let cancelled = false;
    fetch("/api/users/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (cancelled || !me) return;
        const profile = me?.data ?? me;
        setUser(profile);
        try {
          localStorage.setItem(
            "grow_auth",
            JSON.stringify({ token, user: profile })
          );
        } catch {
          // ignore
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [token, user]);

  // Analytics: tie hits to the signed-in account (id and role only), and
  // again when the visitor accepts analytics later in the session.
  useEffect(() => {
    const apply = () => {
      const u = user?.user ?? user;
      setAnalyticsUser(token && u?.id ? { id: u.id, role: u.role } : null);
    };
    apply();
    window.addEventListener("ga_consent_change", apply);
    return () => window.removeEventListener("ga_consent_change", apply);
  }, [token, user]);

  // A same-origin API call that carried our token got a 401 (see
  // Providers): the session is gone. Clear it, and on protected pages go to
  // sign in (detail.redirectTo, already pointing back to this page).
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (e: CustomEvent) => {
      const detail = (e.detail || {}) as { redirectTo?: string };

      setToken(null);
      setUser(null);
      try {
        localStorage.removeItem("grow_auth");
      } catch {
        // ignore
      }
      try {
        clearAuthCookie();
      } catch {
        // ignore
      }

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
        token,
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
