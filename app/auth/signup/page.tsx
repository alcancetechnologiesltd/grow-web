"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import SignupModal from "../../../app/components/SignupModal";
import { storeEnrollmentIntent } from "../../../lib/enrollment-intent";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Check for 'next' parameter and store as intent
  useEffect(() => {
    const nextUrl = searchParams?.get("next");
    if (nextUrl) {
      // If there's a next URL with a courseId, store the intent
      const url = new URL(nextUrl, window.location.origin);
      const courseId = url.searchParams.get("courseId");
      if (courseId && nextUrl.includes("/checkout")) {
        storeEnrollmentIntent(courseId);
      }
    }
  }, [searchParams]);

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
