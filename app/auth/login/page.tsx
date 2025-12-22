"use client";

import { useRouter } from "next/navigation";
import LoginModal from "../../../app/components/LoginModal";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <LoginModal
          onClose={() => router.push("/")}
          onSwitchToSignup={() => router.push("/auth/signup")}
          onForgotPassword={() => router.push("/auth/forgot-password")}
        />
      </div>
    </div>
  );
}
