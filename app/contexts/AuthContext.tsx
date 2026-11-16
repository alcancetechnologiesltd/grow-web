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
} from "../../lib/auth-cookie";

interface AuthContextType {
  showLoginModal: boolean;
  showSignupModal: boolean;
  showForgotPasswordModal: boolean;
  showEmailVerificationModal: boolean;
  verificationEmail: string;
  token: string | null;
  user: any | null;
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
  const [token, setToken] = useState<string | null>(() => {
    try {
      if (typeof window === "undefined") return null;
      const stored = localStorage.getItem("grow_auth");
      const parsed = stored ? JSON.parse(stored) : null;
      // Signed in on the other alcance.ng site (hub/LMS): use the shared cookie.
      return parsed?.token || readAuthCookie() || null;
    } catch (e) {
      console.warn("Failed to read auth from storage", e);
      return readAuthCookie();
    }
  });

  const [user, setUser] = useState<any | null>(() => {
    try {
      if (typeof window === "undefined") return null;
      const stored = localStorage.getItem("grow_auth");
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      return parsed.user || null;
    } catch (e) {
      console.warn("Failed to read auth user from storage", e);
      return null;
    }
  });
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

  // Listen for global unauthorized events (401 responses)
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

  // When a 401 is detected:
  // 1. Clear the local authentication session
  // 2. Remove all auth tokens and cached data
  // 3. Redirect to login page with optional redirect query parameter
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (e: CustomEvent) => {
      try {
        const detail = e.detail || {};

        // Clear authentication state immediately
        setToken(null);
        setUser(null);

        // Clear localStorage
        try {
          localStorage.removeItem("grow_auth");
        } catch (err) {
          console.warn("Failed to remove auth from localStorage", err);
        }

        // Clear the accessToken cookie
        try {
          clearAuthCookie();
        } catch (err) {
          console.warn("Failed to clear cookie", err);
        }

        // Redirect to login page
        if (detail.shouldRedirect) {
          const loginUrl = detail.redirectPath
            ? `/auth/login?redirect=${encodeURIComponent(detail.redirectPath)}`
            : "/auth/login";

          // Use replace to prevent back navigation to the unauthorized page
          window.location.replace(loginUrl);
        }
      } catch (err) {
        console.error("Error handling unauthorized event", err);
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
