"use client";

import { Suspense } from "react";
import { keepRedirect } from "@/lib/auth-redirect";
import { authLinkFragment } from "@/lib/auth-link-params";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import SignupModal from "../../../app/components/SignupModal";
import { storeEnrollmentIntent } from "../../../lib/enrollment-intent";

function PageInner() {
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
    <div className="min-h-screen flex items-start justify-center pt-8 sm:items-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        <SignupModal
          onClose={() => router.push("/")}
          onSwitchToLogin={() => router.push(keepRedirect("/auth/login"))}
          onOpenEmailVerification={(email: string) =>
            router.push(
              `${keepRedirect("/auth/verify-email")}${authLinkFragment({ email })}`,
            )
          }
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
