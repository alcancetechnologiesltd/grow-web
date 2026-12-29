"use client";

import React from "react";
import { keepRedirect } from "@/lib/auth-redirect";
import { useRouter } from "next/navigation";
import { useAuthLinkParams } from "@/lib/auth-link-params";
import EmailVerificationModal from "../../../app/components/EmailVerificationModal";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../../lib/enrollment-intent";

export default function VerifyEmailClient() {
  const router = useRouter();
  // From the email's link or sign-up (#email=…&otp=…, or the older
  // ?email=…&otp=…); cleared from the address bar once read.
  const link = useAuthLinkParams();

  const handleVerify = () => {
    // Check for enrollment intent and redirect accordingly
    const redirectUrl = getPostAuthRedirect();
    clearEnrollmentIntent();

    // Use setTimeout to ensure auth state is fully propagated
    setTimeout(() => {
      router.replace(redirectUrl);
    }, 100);
  };

  if (!link) return null;
  const { email, otp } = link;

  return (
    <div className="min-h-screen flex items-start justify-center pt-8 sm:items-center bg-white p-4 text-gray-900">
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
