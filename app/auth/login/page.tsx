"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import LoginModal from "../../../app/components/LoginModal";
import { useAuth } from "../../../app/contexts/AuthContext";

export default function Page() {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (auth.token) {
      router.replace("/member-area");
    }
  }, [auth.token, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <LoginModal
          onClose={() => router.push("/")}
          onSwitchToSignup={() => router.push("/auth/signup")}
          onForgotPassword={() => router.push("/auth/forgot-password")}
          isStandalone={true}
        />
      </div>
    </div>
  );
}
