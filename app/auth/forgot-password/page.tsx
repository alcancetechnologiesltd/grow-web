"use client";

import { useRouter } from "next/navigation";
import ForgotPasswordModal from "../../../app/components/ForgotPasswordModal";

export default function Page() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <ForgotPasswordModal onClose={() => router.push("/auth/login")} />
      </div>
    </div>
  );
}
