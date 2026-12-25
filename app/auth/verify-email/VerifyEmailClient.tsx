"use client";

import React from "react";
import { keepRedirect } from "@/lib/auth-redirect";
import { useRouter, useSearchParams } from "next/navigation";
import EmailVerificationModal from "../../../app/components/EmailVerificationModal";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../../lib/enrollment-intent";

export default function VerifyEmailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams?.get("email") || "";
  const otp = searchParams?.get("otp") || "";

  const handleVerify = () => {
    // Check for enrollment intent and redirect accordingly
    const redirectUrl = getPostAuthRedirect();
    clearEnrollmentIntent();

    // Use setTimeout to ensure auth state is fully propagated
    setTimeout(() => {
      router.replace(redirectUrl);
    }, 100);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <EmailVerificationModal
          email={email}
          initialCode={otp || undefined}
          autoSubmit={Boolean(otp)}
          onVerify={handleVerify}
          onClose={() => router.push(keepRedirect("/auth/signup"))}
        />
      </div>
    </div>
  );
}
