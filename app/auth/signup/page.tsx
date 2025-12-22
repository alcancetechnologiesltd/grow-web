"use client";

import { useRouter } from "next/navigation";
import SignupModal from "../../../app/components/SignupModal";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <SignupModal
          onClose={() => router.push("/")}
          onSwitchToLogin={() => router.push("/auth/login")}
          onOpenEmailVerification={(email: string) =>
            router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`)
          }
        />
      </div>
    </div>
  );
}
