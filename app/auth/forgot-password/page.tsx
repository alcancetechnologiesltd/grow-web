"use client";

import { useRouter } from "next/navigation";
import ForgotPasswordModal from "../../../app/components/ForgotPasswordModal";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <ForgotPasswordModal onClose={() => router.push("/auth/login")} />
      </div>
    </div>
  );
}
