"use client";

import { useState } from "react";
import { Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import GoogleSignInButton, {
  GOOGLE_SIGN_IN_ENABLED,
} from "./GoogleSignInButton";
import EmailOption from "./EmailOption";
import { useAuth } from "../contexts/AuthContext";
import {
  sanitizeString,
  validateEmail,
  validatePassword,
  passwordValidationError,
  validateName,
} from "../../lib/validation";
import { trackEvent, trackButtonClick } from "../analytics/eventTracking";

interface SignupModalProps {
  onClose: () => void;
  onSwitchToLogin: () => void;
  onOpenEmailVerification?: (email: string) => void;
}

export default function SignupModal(props: SignupModalProps) {
  /**
   * `SignupModal` — handles user registration UI and basic client-side validation.
   * Client component: manage form fields, validation and callbacks only.
   *
   * @param props - SignupModalProps with callbacks for closing and switching.
   * @returns {JSX.Element} The signup form UI.
   */
  const { onSwitchToLogin, onOpenEmailVerification } = props;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  // Course news: ticked by default; unticking it opts the account out.
  const [wantsNews, setWantsNews] = useState(true);
  const [error, setError] = useState("");
  // Google comes first; the email form opens on request (or straight away
  // when Google sign-in isn't configured).
  const [showEmailForm, setShowEmailForm] = useState(!GOOGLE_SIGN_IN_ENABLED);

  const { openEmailVerification } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!agreedToTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    // client-side validation/sanitization
    const cleanName = validateName(name);
    const cleanEmail = validateEmail(email);
    const pwdError = passwordValidationError(password);

    if (!cleanName) {
      setError("Please enter a valid full name (2+ characters).");
      return;
    }
    if (!cleanEmail) {
      setError("Please enter a valid email address.");
      return;
    }
    if (pwdError) {
      setError(pwdError);
      return;
    }

    const cleanPassword = validatePassword(password)!;

    setIsLoading(true);

    try {
      trackEvent("signup_attempt", { agreed_to_terms: agreedToTerms });
    } catch (err) {}

    try {
      const metadata = {
        source: "web",
        referrer:
          typeof document !== "undefined" ? document.referrer || "" : "",
      };

      const res = await fetch(`/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          name: cleanName,
          password: cleanPassword,
          metadata,
          marketingOptOut: !wantsNews,
        }),
      });

      const json = await res.json().catch(() => ({}));

      if (res.ok) {
        // registration accepted — navigate to verification flow
        try {
          trackEvent("signup_success", { email_opt_in: wantsNews });
        } catch (err) {}
        if (onOpenEmailVerification) {
          onOpenEmailVerification(email);
        } else {
          openEmailVerification(email);
        }
      } else {
        // grow-be limits sign-ups per IP (429); its message is not for people.
        const msg =
          res.status === 429
            ? "Too many attempts. Please try again later."
            : json?.message ||
              json?.error ||
              `Registration failed (status ${res.status})`;
        setError(msg);
        try {
          trackEvent("signup_failure", { error: msg });
        } catch (err) {}
      }
    } catch (err) {
      console.error("Signup error", err);
      setError("Signup failed — please try again.");
      try {
        trackEvent("signup_failure", { error: "exception" });
      } catch (err) {}
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          Create Account
        </h2>
        <p className="text-sm text-gray-600">
          Start your learning journey today
        </p>
      </div>

      {/* Google first */}
      {GOOGLE_SIGN_IN_ENABLED && (
        <>
          <GoogleSignInButton text="signup_with" />
          <p className="mt-3 text-center text-xs text-gray-500">
            By continuing, you agree to the{" "}
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#D84315] hover:underline"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#D84315] hover:underline"
            >
              Privacy Policy
            </a>
            . We&apos;ll email you new courses, learning tips and offers; you can
            unsubscribe from any email or in your settings.
          </p>
        </>
      )}

      <EmailOption
        open={showEmailForm}
        showDivider={GOOGLE_SIGN_IN_ENABLED}
        onOpen={() => {
          try {
            trackButtonClick("signup_use_email", "Continue with email");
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
          {/* Name Input */}
          <div>
            <label
              htmlFor="signup-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Full Name
            </label>
            <div className="relative">
              <User
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                id="signup-name"
                autoFocus={GOOGLE_SIGN_IN_ENABLED}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              />
            </div>
          </div>

          {/* Email Input */}
          <div>
            <label
              htmlFor="signup-email"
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
                id="signup-email"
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
              htmlFor="signup-password"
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
                id="signup-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                required
                minLength={8}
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
            <p className="mt-1 text-xs text-gray-500">
              Must be at least 8 characters
            </p>
          </div>

          {/* Terms Checkbox */}
          <div className="flex items-start">
            <input
              id="terms"
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-[#D84315] focus:ring-2 focus:ring-[#D84315]"
            />
            <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
              I agree to the{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#D84315] hover:text-[#BF360C] hover:underline"
                onClick={() => {
                  try {
                    trackEvent("open_terms", {});
                  } catch (err) {}
                }}
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#D84315] hover:text-[#BF360C] hover:underline"
                onClick={() => {
                  try {
                    trackEvent("open_privacy", {});
                  } catch (err) {}
                }}
              >
                Privacy Policy
              </a>
            </label>
          </div>

          {/* Course news: ticked by default; untick to opt out */}
          <div className="flex items-start">
            <input
              id="signup-news"
              type="checkbox"
              checked={wantsNews}
              onChange={(e) => setWantsNews(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-[#D84315] focus:ring-2 focus:ring-[#D84315]"
            />
            <label htmlFor="signup-news" className="ml-2 text-sm text-gray-600">
              Send me course news and offers (you can unsubscribe any time)
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !agreedToTerms}
            className="w-full rounded-lg bg-[#D84315] py-3 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>
      </EmailOption>


      {/* Login Link */}
      <div className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => {
            try {
              trackButtonClick("login_switch", "Log in");
            } catch (err) {}
            onSwitchToLogin();
          }}
          className="font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
        >
          Log in
        </button>
      </div>
    </div>
  );
}
