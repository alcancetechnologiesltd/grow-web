"use client";

import { Suspense } from "react";

import { useRouter, useSearchParams } from "next/navigation";
import ForgotPasswordModal from "../../../app/components/ForgotPasswordModal";

function PageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const otp = searchParams.get("otp");

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <ForgotPasswordModal
          onClose={() => router.push("/auth/login")}
          initialEmail={email || ""}
          initialOtp={otp || ""}
        />
      </div>
    </div>
  );
}

// Reads the URL query, so it renders inside Suspense (required for prerendering).
export default function Page(props: any) {
  return (
    <Suspense fallback={null}>
      <PageInner {...props} />
    </Suspense>
  );
}
