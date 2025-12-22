"use client";

import { useRouter, useSearchParams } from "next/navigation";
import ForgotPasswordModal from "../../../app/components/ForgotPasswordModal";

export default function Page() {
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
