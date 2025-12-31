"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { sanitizeString } from "../../lib/validation";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../lib/enrollment-intent";

interface EmailVerificationModalProps {
  email: string;
  onVerify: () => void;
  onClose: () => void;
  initialCode?: string;
  autoSubmit?: boolean;
}

export default function EmailVerificationModal({
  email,
  onVerify,
  onClose,
  initialCode,
  autoSubmit,
}: EmailVerificationModalProps) {
  /**
   * `EmailVerificationModal` — collects and validates a 6-digit verification code.
   * Client component that manages verification input state.
   * Now supports intent-preserving redirect after successful verification.
   *
   * @param props - EmailVerificationModalProps with email and callbacks.
   * @returns {JSX.Element} The email verification UI.
   */
  const [code, setCode] = useState(initialCode || "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const timerRef = useRef<number | null>(null);

  // verify function extracted so it can be reused for auto-submission
  const verifyCode = async (otpCode: string) => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: sanitizeString(email), otp: otpCode }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        const token = json?.access_token || json?.accessToken || json?.token;
        const user = json?.user || json?.data || null;
        if (token) {
          login(token, user);

          // Check for enrollment intent and redirect accordingly
          const redirectUrl = getPostAuthRedirect();
          const hasEnrollmentIntent = redirectUrl !== "/member-area";
          clearEnrollmentIntent();

          // If there's a custom redirect, use it instead of the default onVerify callback
          if (hasEnrollmentIntent) {
            // Use setTimeout to ensure auth state is fully propagated
            setTimeout(() => {
              window.location.href = redirectUrl;
            }, 200);
            return;
          }
        }
        onVerify();
      } else {
        const msg =
          json?.message ||
          json?.error ||
          `Verification failed (status ${res.status})`;
        setError(msg);
      }
    } catch (err) {
      console.error("Verify error", err);
      setError("Verification failed — please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      autoSubmit &&
      initialCode &&
      initialCode.replace(/[^0-9]/g, "").length === 6
    ) {
      void verifyCode(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSubmit, initialCode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length <= 6) {
      setCode(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.replace(/[^0-9]/g, "").length !== 6) {
      setError("Please enter a valid 6-digit code.");
      return;
    }
    await verifyCode(code);
  };

  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // start interval if not already started
    if (!timerRef.current) {
      timerRef.current = window.setInterval(() => {
        setResendCooldown((c) => {
          if (c <= 1) {
            if (timerRef.current) {
              window.clearInterval(timerRef.current);
              timerRef.current = null;
            }
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [resendCooldown]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const handleResend = async () => {
    if (!email) {
      setError("No email provided to resend verification.");
      return;
    }
    if (resendCooldown > 0) return;

    setIsResending(true);
    setError("");
    setResendMessage("");
    try {
      const res = await fetch(`/api/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: sanitizeString(email) }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setResendMessage(
          json?.message || "Verification code resent. Check your email."
        );
        setResendCooldown(60);
      } else {
        const msg = json?.message || json?.error || `Resend failed`;
        setError(msg);
      }
    } catch (err) {
      console.error("Resend error", err);
      setError("Resend failed — please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          Verify Your Email
        </h2>
        <p className="text-sm text-gray-600">
          A 6-digit verification code has been sent to{" "}
          <span className="font-medium">{email}</span>. Please check your inbox
          — including your spam or junk folder — if you don’t see the email.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="verification-code"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Verification Code
          </label>
          <input
            id="verification-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={handleChange}
            placeholder="Enter 6-digit code"
            required
            className="w-full rounded-lg border border-gray-300 py-3 px-4 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] tracking-[0.5em] text-center"
          />
        </div>
        {error && (
          <div className="text-red-600 text-sm text-center">{error}</div>
        )}
        <button
          type="submit"
          disabled={isLoading || code.length !== 6}
          className="w-full rounded-lg bg-[#D84315] py-3 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Verifying..." : "Verify"}
        </button>
      </form>
      <div className="mt-6 text-center space-y-3">
        {resendMessage && (
          <div className="text-sm text-green-700">{resendMessage}</div>
        )}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending || resendCooldown > 0}
            className="font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isResending
              ? "Resending..."
              : resendCooldown > 0
              ? `Resend code (${resendCooldown}s)`
              : "Resend code"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
          >
            Back to Signup
          </button>
        </div>
      </div>
    </div>
  );
}
