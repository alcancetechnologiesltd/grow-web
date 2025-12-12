"use client";

import { AuthProvider } from "./contexts/AuthContext";
import Header from "./components/Header";
import Hero from "./components/Hero";
import FeaturedCourses from "./components/FeaturedCourses";
import Categories from "./components/Categories";
import Features from "./components/Features";
import Footer from "./components/Footer";
import Modal from "./components/Modal";
import LoginModal from "./components/LoginModal";
import SignupModal from "./components/SignupModal";
import ForgotPasswordModal from "./components/ForgotPasswordModal";
import EmailVerificationModal from "./components/EmailVerificationModal";
import { useAuth } from "./contexts/AuthContext";

/**
 * `HomeContent` — main page content used inside `AuthProvider`.
 * Renders header, hero, and key sections plus auth modals.
 */
function HomeContent() {
  const {
    showLoginModal,
    showSignupModal,
    showForgotPasswordModal,
    showEmailVerificationModal,
    verificationEmail,
    openLogin,
    openSignup,
    closeModals,
  } = useAuth();

  return (
    <>
      <div className="min-h-screen">
        <Header />
        <main>
          <Hero />
          <FeaturedCourses />
          <Categories />
          <Features />
        </main>
        <Footer />
      </div>

      {/* Auth Modals */}
      <Modal isOpen={showLoginModal} onClose={closeModals}>
        <LoginModal onClose={closeModals} onSwitchToSignup={openSignup} />
      </Modal>

      <Modal isOpen={showSignupModal} onClose={closeModals}>
        <SignupModal onClose={closeModals} onSwitchToLogin={openLogin} />
      </Modal>

      <Modal isOpen={showForgotPasswordModal} onClose={closeModals}>
        <ForgotPasswordModal onClose={closeModals} />
      </Modal>

      <Modal isOpen={showEmailVerificationModal} onClose={closeModals}>
        <EmailVerificationModal
          email={verificationEmail}
          onVerify={openLogin}
          onClose={openSignup}
        />
      </Modal>
    </>
  );
}

export default function Home() {
  /**
   * `Home` — default page exporting the authenticated page wrapper.
   * Wraps `HomeContent` with `AuthProvider` for modal state access.
   *
   * @returns {JSX.Element} The home page component.
   */
  return (
    <AuthProvider>
      <HomeContent />
    </AuthProvider>
  );
}
