"use client";

import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import GoogleIcon from "./GoogleIcon";
import { useAuth } from "../contexts/AuthContext";

interface LoginModalProps {
  onClose: () => void;
  onSwitchToSignup: () => void;
}

export default function LoginModal({
  onClose,
  onSwitchToSignup,
}: LoginModalProps) {
  /**
   * `LoginModal` — handles user login UI and basic validation state.
   * This is a client component; keep logic limited to form state and calls.
   *
   * @param props - LoginModalProps containing callbacks for close and switching flows.
   * @returns {JSX.Element} The login form UI.
   */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // TODO: Implement actual login logic
    console.log("Login attempt:", { email, password });

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      onClose();
    }, 1000);
  };

  const { openForgotPassword } = useAuth();

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">Welcome Back!</h2>
        <p className="text-sm text-gray-600">
          Log in to continue your learning journey
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
              className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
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
              className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-12 text-sm focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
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
            onClick={openForgotPassword}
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

      {/* Divider */}
      <div className="my-6 flex items-center">
        <div className="flex-1 border-t border-gray-300"></div>
        <span className="px-4 text-sm text-gray-500">or</span>
        <div className="flex-1 border-t border-gray-300"></div>
      </div>

      {/* Social Login */}
      <button
        type="button"
        disabled
        className="w-full flex items-center justify-center gap-2 rounded-lg border border-gray-300 py-3 text-sm font-medium text-gray-400 bg-gray-50 cursor-not-allowed"
        title="Google sign-in coming soon"
      >
        <GoogleIcon className="h-5 w-5" />
        Continue with Google
      </button>

      {/* Sign Up Link */}
      <div className="mt-6 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
        >
          Sign up
        </button>
      </div>
    </div>
  );
}
