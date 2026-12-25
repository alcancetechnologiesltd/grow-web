"use client";

import { useRouter } from "next/navigation";
import { keepRedirect } from "@/lib/auth-redirect";
import { useEffect, useState } from "react";
import { sessionExpiredInUrl } from "../../../lib/auth-cookie";
import LoginModal from "../../../app/components/LoginModal";
import { useAuth } from "../../../app/contexts/AuthContext";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../../lib/enrollment-intent";

export default function Page() {
  const router = useRouter();
  const auth = useAuth();

  // Sent here because the session ended (expired, or signed out elsewhere).
  const [expired, setExpired] = useState(false);
  useEffect(() => setExpired(sessionExpiredInUrl()), []);

  useEffect(() => {
    if (!auth.token) return;
    // Just signed in, or arrived already signed in: go on, but only once the
    // server accepts the token. A stale one would bounce straight back.
    let cancelled = false;
    const go = () => {
      if (cancelled) return;
      const redirectUrl = getPostAuthRedirect();
      clearEnrollmentIntent();
      router.replace(redirectUrl);
    };
    fetch("/api/users/me", {
      headers: { Authorization: `Bearer ${auth.token}` },
      cache: "no-store",
    })
      .then((res) => {
        // 401: the fetch watcher in Providers clears the session; stay here.
        if (res.status !== 401) go();
      })
      .catch(go); // offline or API down: carry on
    return () => {
      cancelled = true;
    };
  }, [auth.token, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 text-gray-900">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm p-6">
        {expired && !auth.token && (
          <p role="status" className="mb-4 rounded bg-amber-50 p-3 text-sm text-amber-900">
            Your session has ended. Please sign in again.
          </p>
        )}
        <LoginModal
          onClose={() => router.push("/")}
          onSwitchToSignup={() => router.push(keepRedirect("/auth/signup"))}
          onForgotPassword={() => router.push(keepRedirect("/auth/forgot-password"))}
          isStandalone={true}
        />
      </div>
    </div>
  );
}
