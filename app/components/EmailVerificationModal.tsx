"use client";

import { useState } from "react";

interface EmailVerificationModalProps {
  email: string;
  onVerify: () => void;
  onClose: () => void;
}

export default function EmailVerificationModal({
  email,
  onVerify,
  onClose,
}: EmailVerificationModalProps) {
  /**
   * `EmailVerificationModal` — collects and validates a 6-digit verification code.
   * Client component that manages verification input state.
   *
   * @param props - EmailVerificationModalProps with email and callbacks.
   * @returns {JSX.Element} The email verification UI.
   */
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length <= 6) {
      setCode(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    // TODO: Implement actual verification logic
    setTimeout(() => {
      setIsLoading(false);
      if (code === "123456") {
        onVerify();
      } else {
        setError("Invalid code. Please try again.");
      }
    }, 1000);
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          Verify Your Email
        </h2>
        <p className="text-sm text-gray-600">
          A 6-digit verification code has been sent to{" "}
          <span className="font-medium">{email}</span>.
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
            className="w-full rounded-lg border border-gray-300 py-3 px-4 text-sm focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] tracking-[0.5em] text-center"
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
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onClose}
          className="font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
        >
          Back to Signup
        </button>
      </div>
    </div>
  );
}
