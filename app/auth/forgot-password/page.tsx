"use client";

import { Suspense } from "react";

import { useRouter } from "next/navigation";
import { useAuthLinkParams } from "@/lib/auth-link-params";
import ForgotPasswordModal from "../../../app/components/ForgotPasswordModal";

function PageInner() {
  const router = useRouter();
  // From the reset email's link (#email=…&otp=…, or the older ?email=…).
  const link = useAuthLinkParams();
  if (!link) return null;

  return (
    <div className="min-h-screen flex items-start justify-center pt-8 sm:items-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <ForgotPasswordModal
          onClose={() => router.push("/auth/login")}
          initialEmail={link.email}
          initialOtp={link.otp}
        />
      </div>
    </div>
  );
}

// Reads the URL in the browser only; Suspense kept for the prerender.
export default function Page(props: any) {
  return (
    <Suspense fallback={null}>
      <PageInner {...props} />
    </Suspense>
  );
}
