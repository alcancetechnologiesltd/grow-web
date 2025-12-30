"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";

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
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      return parsed.token || null;
    } catch (e) {
      console.warn("Failed to read auth from storage", e);
      return null;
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
        // Also set a client cookie so server-side app routes can read the
        // access token from `cookies()` and forward it to the API.
        // Cookie is intentionally not HttpOnly so client can manage it.
        const maxAge = 60 * 60 * 24 * 30; // 30 days
        document.cookie = `accessToken=${encodeURIComponent(
          newToken
        )}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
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
        // Clear the accessToken cookie so server-side routes stop forwarding it.
        document.cookie = `accessToken=; Path=/; Max-Age=0; SameSite=Lax`;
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

  // Listen for global unauthorized events so we can show the login modal
  // instead of forcing a full-page navigation. This helps keep users on
  // the current screen when an API call returns 401 (e.g., during modal
  // form submissions).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (e: any) => {
      try {
        setShowLoginModal(true);
      } catch (err) {
        // ignore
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
