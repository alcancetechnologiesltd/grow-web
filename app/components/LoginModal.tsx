"use client";

import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import EmailOption from "./EmailOption";
import GoogleSignInButton, {
  GOOGLE_SIGN_IN_ENABLED,
} from "./GoogleSignInButton";
import { useAuth } from "../contexts/AuthContext";
import { validateEmail, validatePassword } from "../../lib/validation";
import { useRouter } from "next/navigation";
import { keepRedirect } from "../../lib/auth-redirect";
import { authLinkFragment } from "../../lib/auth-link-params";
import { trackEvent, trackButtonClick } from "../analytics/eventTracking";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../lib/enrollment-intent";

interface LoginModalProps {
  onClose: () => void;
  onSwitchToSignup: () => void;
  onForgotPassword?: () => void;
  isStandalone?: boolean;
}

export default function LoginModal({
  onClose,
  onSwitchToSignup,
  onForgotPassword,
  isStandalone = false,
}: LoginModalProps) {
  const auth = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // Google comes first; the email form opens on request (or straight away
  // when Google sign-in isn't configured).
  const [showEmailForm, setShowEmailForm] = useState(!GOOGLE_SIGN_IN_ENABLED);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    // client-side validation
    const cleanEmail = validateEmail(email);
    const cleanPassword = (password || "").trim();
    if (!cleanEmail) {
      setError("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }
    if (!cleanPassword) {
      setError("Please enter your password.");
      setIsLoading(false);
      return;
    }

    // Track login attempt
    try {
      trackEvent("login_attempt", {
        method: "password",
        email_provided: !!email,
      });
    } catch (err) {}

    try {
      const res = await fetch(`/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        // Signed in: the server set the session cookies and sent the profile.
        const user = json?.user || null;
        if (user) {
          auth.login(user);
          try {
            trackEvent("login_success", { method: "password" });
          } catch (err) {}

          if (!isStandalone) {
            onClose();
          }

          // Check for enrollment intent and redirect accordingly
          const redirectUrl = getPostAuthRedirect();
          clearEnrollmentIntent();

          // Use setTimeout to ensure auth state is fully propagated
          setTimeout(() => {
            router.replace(redirectUrl);
          }, 100);
          return;
        }

        // No user returned — backend may indicate email not verified
        const msg = json?.message || json?.error || "Login failed";
        if (typeof msg === "string" && msg.includes("Email not verified")) {
          // Open verification page with email (and otp if provided)
          // In the fragment, never the query (see lib/auth-link-params).
          const otp = json?.otp || json?.code || json?.verification_code;
          router.push(
            `${keepRedirect("/auth/verify-email")}${authLinkFragment({
              email: cleanEmail,
              otp: otp ? String(otp) : "",
            })}`,
          );
          return;
        }

        // Fallback: show message as error
        setError(msg);
        try {
          trackEvent("login_failure", { error: msg });
        } catch (err) {}
      } else {
        const msg =
          json?.message || json?.error || `Login failed (status ${res.status})`;
        setError(msg);
        try {
          trackEvent("login_failure", { error: msg });
        } catch (err) {}
      }
    } catch (err) {
      console.error("Login error", err);
      setError("Login failed — please try again.");
      try {
        trackEvent("login_failure", { error: "exception" });
      } catch (err) {}
    } finally {
      setIsLoading(false);
    }
  };
  const { openForgotPassword } = auth;

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">Welcome Back!</h2>
        <p className="text-sm text-gray-600">
          Log in to continue your learning journey
        </p>
      </div>

      {/* Google first */}
      <GoogleSignInButton
        text="continue_with"
        onSignedIn={isStandalone ? undefined : onClose}
      />

      <EmailOption
        open={showEmailForm}
        showDivider={GOOGLE_SIGN_IN_ENABLED}
        onOpen={() => {
          try {
            trackButtonClick("login_use_email", "Continue with email");
          } catch (err) {}
          setShowEmailForm(true);
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="mb-2 rounded-lg bg-red-50 p-2 text-sm text-red-600">
              {error}
            </div>
          )}
          {/* Email Input */}
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                id="login-email"
                autoFocus={GOOGLE_SIGN_IN_ENABLED}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-12 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-600 focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <button
              type="button"
              className="text-sm font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
              onClick={() => {
                try {
                  trackButtonClick("forgot_password", "Forgot password");
                } catch (err) {}
                onForgotPassword ? onForgotPassword() : openForgotPassword();
              }}
            >
              Forgot password?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#D84315] py-3 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Logging in..." : "Log In"}
          </button>
        </form>
      </EmailOption>


      {/* Sign Up Link */}
      <div className="mt-6 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={() => {
            try {
              trackButtonClick("signup_switch", "Sign up");
            } catch (err) {}
            onSwitchToSignup();
          }}
          className="font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
        >
          Sign up
        </button>
      </div>
    </div>
  );
}
