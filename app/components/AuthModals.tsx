"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../lib/enrollment-intent";
import Modal from "./Modal";
import LoginModal from "./LoginModal";
import SignupModal from "./SignupModal";
import ForgotPasswordModal from "./ForgotPasswordModal";
import EmailVerificationModal from "./EmailVerificationModal";

/**
 * Log in, sign up, forgot password and verify email. Rendered once by the
 * site header, so every page with the header can open them.
 */
export default function AuthModals() {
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
  const router = useRouter();

  // After verifying, the user is signed in: close the modals and send them on
  // to where they were going (as VerifyEmailClient does), not back to log in.
  const handleVerified = () => {
    const redirectUrl = getPostAuthRedirect();
    clearEnrollmentIntent();
    closeModals();
    if (redirectUrl.startsWith("/")) router.push(redirectUrl);
    else window.location.assign(redirectUrl);
  };

  return (
    <>
      <Modal isOpen={showLoginModal} onClose={closeModals} ariaLabel="Log in">
        <LoginModal onClose={closeModals} onSwitchToSignup={openSignup} />
      </Modal>
      <Modal isOpen={showSignupModal} onClose={closeModals} ariaLabel="Sign up">
        <SignupModal onClose={closeModals} onSwitchToLogin={openLogin} />
      </Modal>
      <Modal
        isOpen={showForgotPasswordModal}
        onClose={closeModals}
        ariaLabel="Reset password"
      >
        <ForgotPasswordModal onClose={closeModals} onSuccess={openLogin} />
      </Modal>
      <Modal
        isOpen={showEmailVerificationModal}
        onClose={closeModals}
        ariaLabel="Verify your email"
      >
        <EmailVerificationModal
          email={verificationEmail}
          onVerify={handleVerified}
          onClose={openSignup}
        />
      </Modal>
    </>
  );
}
