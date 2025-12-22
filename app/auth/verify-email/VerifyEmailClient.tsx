"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import EmailVerificationModal from "../../../app/components/EmailVerificationModal";

export default function VerifyEmailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams?.get("email") || "";
  const otp = searchParams?.get("otp") || "";

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <EmailVerificationModal
          email={email}
          initialCode={otp || undefined}
          autoSubmit={Boolean(otp)}
          onVerify={() => router.push("/member-area")}
          onClose={() => router.push("/auth/signup")}
        />
      </div>
    </div>
  );
}
