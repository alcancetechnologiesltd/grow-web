"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import {
  hasRouteAccess,
  isProtectedRoute,
  getAllowedRolesForRoute,
  validateRouteAccess,
  getRouteArea,
  isChildRoute,
} from "../../lib/rbac";
import AppLoadingScreen from "./AppLoadingScreen";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
}

export default function ProtectedRoute({
  children,
  requiredRoles,
}: ProtectedRouteProps) {
  /**
   * `ProtectedRoute` — HOC that protects routes based on user role and authentication.
   * Automatically redirects unauthorized users to appropriate pages.
   * Enforces access control for both parent and child routes.
   *
   * @param children - The protected content to render
   * @param requiredRoles - Optional array of roles that can access this route
   */
  const router = useRouter();
  const pathname = usePathname();
  const { user, token } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      const routeArea = getRouteArea(pathname);
      const isChild = isChildRoute(pathname);

      // Enhanced logging for debugging
      if (process.env.NODE_ENV === "development") {
        console.log("[ProtectedRoute] Checking access:", {
          pathname,
          routeArea,
          isChildRoute: isChild,
          userRole: user?.role,
          hasToken: !!token,
        });
      }

      // If route is not protected, allow access
      if (!isProtectedRoute(pathname)) {
        setHasAccess(true);
        setIsChecking(false);
        return;
      }

      // Check if user is authenticated
      if (!token || !user) {
        console.warn(
          `[RBAC] Unauthenticated access attempt to protected route: ${pathname}`
        );
        // Not authenticated - redirect to login
        router.push(`/?redirect=${encodeURIComponent(pathname)}`);
        setHasAccess(false);
        setIsChecking(false);
        return;
      }

      // Check role-based access
      const userRole = user.role;

      // If specific roles are provided, check against them
      if (requiredRoles && requiredRoles.length > 0) {
        const hasRequiredRole = requiredRoles.some(
          (role) => role.toLowerCase() === userRole?.toLowerCase()
        );

        if (!hasRequiredRole) {
          console.warn(
            `[RBAC] Role mismatch: User "${userRole}" requires one of [${requiredRoles.join(
              ", "
            )}] for ${pathname}`
          );
          // User doesn't have required role - redirect to unauthorized
          router.push("/unauthorized");
          setHasAccess(false);
          setIsChecking(false);
          return;
        }
      }

      // Perform comprehensive route validation
      const validationResult = validateRouteAccess(userRole, pathname);

      if (!validationResult.allowed) {
        // Log detailed access denial information
        console.warn(`[RBAC] Access denied:`, {
          pathname,
          routeArea,
          isChildRoute: isChild,
          userRole,
          userRoleLevel: validationResult.userRoleLevel,
          requiredRoles: validationResult.requiredRoles,
          reason: validationResult.reason,
          timestamp: new Date().toISOString(),
        });

        router.push("/unauthorized");
        setHasAccess(false);
        setIsChecking(false);
        return;
      }

      // Log successful access in development
      if (process.env.NODE_ENV === "development") {
        console.log(`[RBAC] Access granted:`, {
          pathname,
          routeArea,
          isChildRoute: isChild,
          userRole,
          userRoleLevel: validationResult.userRoleLevel,
        });
      }

      // All checks passed
      setHasAccess(true);
      setIsChecking(false);
    };

    checkAccess();
  }, [pathname, user, token, requiredRoles, router]);

  // Show loading state while checking access
  if (isChecking) {
    return <AppLoadingScreen message="Verifying access..." />;
  }

  // Show nothing if access is denied (redirect is in progress)
  if (!hasAccess) {
    return null;
  }

  // Render protected content
  return <>{children}</>;
}
