"use client";

import { useRouter } from "next/navigation";
import SignupModal from "../../../app/components/SignupModal";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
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
