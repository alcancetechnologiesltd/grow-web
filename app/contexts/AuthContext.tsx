"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface AuthContextType {
  showLoginModal: boolean;
  showSignupModal: boolean;
  showForgotPasswordModal: boolean;
  showEmailVerificationModal: boolean;
  verificationEmail: string;
  openLogin: () => void;
  openSignup: () => void;
  openForgotPassword: () => void;
  openEmailVerification: (email: string) => void;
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

  return (
    <AuthContext.Provider
      value={{
        showLoginModal,
        showSignupModal,
        showForgotPasswordModal,
        showEmailVerificationModal,
        verificationEmail,
        openLogin,
        openSignup,
        openForgotPassword,
        openEmailVerification,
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
