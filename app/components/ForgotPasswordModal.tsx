"use client";

import { useState, useRef, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { validateEmail, validatePassword } from "../../lib/validation";

interface ForgotPasswordModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  initialEmail?: string;
  initialOtp?: string;
}

export default function ForgotPasswordModal({
  onClose,
  onSuccess,
  initialEmail = "",
  initialOtp = "",
}: ForgotPasswordModalProps) {
  /**
   * `ForgotPasswordModal` — UI for requesting a password reset and resetting it with OTP.
   * Client-side component that manages form state and submission state.
   *
   * @param props - ForgotPasswordModalProps with `onClose` callback.
   * @returns {JSX.Element} The forgot-password form UI.
   */
  const [step, setStep] = useState<"email" | "otp">(
    initialOtp ? "otp" : "email"
  );
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState(initialOtp);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const timerRef = useRef<number | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    const cleanEmail = validateEmail(email);
    if (!cleanEmail) {
      setError("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setStep("otp");
      } else {
        const msg =
          json?.message ||
          json?.error ||
          `Request failed (status ${res.status})`;
        setError(msg);
      }
    } catch (err: any) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (resendCooldown <= 0) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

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

  const handleResendReset = async () => {
    const cleanEmail = validateEmail(email);
    if (!cleanEmail) {
      setError("Please enter a valid email address to resend code.");
      return;
    }
    if (resendCooldown > 0) return;

    setIsResending(true);
    setError("");
    setResendMessage("");
    try {
      const res = await fetch(`/api/auth/resend-reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setResendMessage(
          "Reset code resent. Check your email — including your spam or junk folder."
        );
        setResendCooldown(60);
      } else {
        const msg = json?.message || json?.error || `Resend failed`;
        setError(msg);
      }
    } catch (err) {
      console.error("Resend reset error", err);
      setError("Resend failed — please try again.");
    } finally {
      setIsResending(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const cleanPassword = validatePassword(newPassword);
    if (!cleanPassword) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp: otp.replace(/[^0-9]/g, ""),
          newPassword: cleanPassword,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess) {
            onSuccess();
          } else {
            onClose();
          }
        }, 2000);
      } else {
        const msg =
          json?.message || json?.error || `Reset failed (status ${res.status})`;
        setError(msg);
      }
    } catch (err: any) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center">
        <div className="mb-6">
          <h2 className="mb-2 text-2xl font-bold text-gray-900">
            Password Reset Successful
          </h2>
          <p className="text-sm text-gray-600">
            Your password has been reset. You will be redirected to login
            shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          {step === "email" ? "Reset Password" : "Enter Reset Code"}
        </h2>
        <p className="text-sm text-gray-600">
          {step === "email"
            ? "Enter your email address and we'll send you a reset code."
            : "Enter the code sent to your email and your new password."}
        </p>
      </div>
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}
      {step === "email" ? (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#D84315] py-3 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Sending..." : "Send Reset Code"}
          </button>
        </form>
      ) : (
        <>
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="otp"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Reset Code
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter the 6-digit code"
                required
                className="w-full rounded-lg border border-gray-300 py-3 px-4 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              />
            </div>
            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                New Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-12 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-12 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-[#D84315] py-3 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            {resendMessage && (
              <div className="text-sm text-green-700">{resendMessage}</div>
            )}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleResendReset}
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
                Back to Login
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
