"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { useVerifiedUser } from "./VerifiedSession";
import {
  getDefaultRouteForRole,
  hasRouteAccess,
  isProtectedRoute,
} from "../../lib/rbac";
import AppLoadingScreen from "./AppLoadingScreen";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
}

/**
 * Client-side guard for dashboard areas. The server layout has already
 * checked the session (lib/server-session); this keeps client navigation in
 * line with it. The role comes from the server-verified user when there is
 * one, never only from what the browser has cached. Data is protected
 * separately: every API call is checked by grow-be.
 */
export default function ProtectedRoute({
  children,
  requiredRoles,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, signedIn, authReady } = useAuth();
  const verified = useVerifiedUser();
  const [state, setState] = useState<"checking" | "allowed" | "denied">(
    "checking",
  );

  const role: string | undefined = verified?.role ?? user?.role;

  // Server-verified user whose role allows this path.
  const serverAllowed =
    !!verified?.role &&
    (!requiredRoles?.length ||
      requiredRoles.some(
        (r) => r.toUpperCase() === verified.role.toUpperCase(),
      )) &&
    (!isProtectedRoute(pathname) || hasRouteAccess(verified.role, pathname));

  useEffect(() => {
    if (!isProtectedRoute(pathname)) {
      setState("allowed");
      return;
    }
    // The stored session hasn't been read yet: don't treat that as signed out.
    if (!authReady) return;
    if (!signedIn) {
      setState("denied");
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    // Signed in but the profile is still loading: wait for it.
    if (!role) {
      setState("checking");
      return;
    }
    const roleOk =
      !requiredRoles?.length ||
      requiredRoles.some((r) => r.toUpperCase() === role.toUpperCase());
    if (!roleOk || !hasRouteAccess(role, pathname)) {
      setState("denied");
      router.replace(getDefaultRouteForRole(role));
      return;
    }
    setState("allowed");
  }, [pathname, role, signedIn, authReady, requiredRoles, router]);

  if (state === "checking") {
    // The server layout already checked this session and role for this
    // page: render it while the client check finishes (the effect above
    // still redirects if that check fails). Only when the server couldn't
    // verify (grow-be unreachable) do we wait here.
    if (serverAllowed) return <>{children}</>;
    return <AppLoadingScreen message="Verifying access..." />;
  }
  if (state === "denied") return null;
  return <>{children}</>;
}
