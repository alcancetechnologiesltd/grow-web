"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { getDefaultRouteForRole } from "../../lib/rbac";
import { AlertTriangle, Home, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  /**
   * `UnauthorizedPage` — displays when user attempts to access a route they don't have permission for.
   * Provides helpful actions based on user's authentication status and role.
   */
  const router = useRouter();
  const { user, signedIn } = useAuth();
  const [defaultRoute, setDefaultRoute] = useState("/");

  useEffect(() => {
    if (user?.role) {
      setDefaultRoute(getDefaultRouteForRole(user.role));
    }
  }, [user]);

  const handleGoBack = () => {
    router.back();
  };

  const handleGoHome = () => {
    router.push("/");
  };

  const handleGoToDefaultArea = () => {
    router.push(defaultRoute);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 text-center mb-3">
          Access Denied
        </h1>

        {/* Message */}
        <p className="text-gray-600 text-center mb-2">
          You don&apos;t have permission to access this page.
        </p>

        {user && (
          <p className="text-sm text-gray-500 text-center mb-6">
            Your current role:{" "}
            <span className="font-semibold">{user.role}</span>
          </p>
        )}

        {!signedIn && (
          <p className="text-sm text-gray-500 text-center mb-6">
            Please log in with an account that has the required permissions.
          </p>
        )}

        {/* Actions */}
        <div className="space-y-3">
          {signedIn && user && (
            <button
              onClick={handleGoToDefaultArea}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#D84315] text-white rounded-lg font-medium hover:bg-[#C0392B] transition-colors"
            >
              <Home className="w-5 h-5" />
              Go to My Dashboard
            </button>
          )}

          <button
            onClick={handleGoBack}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </button>

          <button
            onClick={handleGoHome}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            <Home className="w-5 h-5" />
            Go to Home Page
          </button>
        </div>

        {/* Help text */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            If you believe this is an error, please contact support or your
            administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
