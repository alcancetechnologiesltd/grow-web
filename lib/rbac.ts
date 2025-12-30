/**
 * RBAC (Role-Based Access Control) utilities
 * Provides type-safe role management and access control
 */

export enum UserRole {
  USER = "USER",
  TUTOR = "TUTOR",
  ADMIN = "ADMIN",
  SUPERADMIN = "SUPERADMIN",
}

export type UserRoleType = keyof typeof UserRole;

/**
 * Route to role mapping
 * Defines which roles can access which route prefixes
 * ALL child routes inherit parent route permissions
 */
export const ROUTE_ACCESS_MAP: Record<string, UserRole[]> = {
  // Member Area - All authenticated users
  "/member-area": [
    UserRole.USER,
    UserRole.TUTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  ],
  "/member-area/users-courses": [
    UserRole.USER,
    UserRole.TUTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  ],
  "/member-area/progress": [
    UserRole.USER,
    UserRole.TUTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  ],
  "/member-area/profile": [
    UserRole.USER,
    UserRole.TUTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  ],
  "/member-area/settings": [
    UserRole.USER,
    UserRole.TUTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  ],

  // Tutor Area - Tutors and above
  "/tutor-area": [UserRole.TUTOR, UserRole.ADMIN, UserRole.SUPERADMIN],
  "/tutor-area/courses": [UserRole.TUTOR, UserRole.ADMIN, UserRole.SUPERADMIN],
  "/tutor-area/progress": [UserRole.TUTOR, UserRole.ADMIN, UserRole.SUPERADMIN],
  "/tutor-area/profile": [UserRole.TUTOR, UserRole.ADMIN, UserRole.SUPERADMIN],
  "/tutor-area/settings": [UserRole.TUTOR, UserRole.ADMIN, UserRole.SUPERADMIN],

  // Admin Area - Admins and above
  "/admin-area": [UserRole.ADMIN, UserRole.SUPERADMIN],
  "/admin-area/courses": [UserRole.ADMIN, UserRole.SUPERADMIN],
  "/admin-area/progress": [UserRole.ADMIN, UserRole.SUPERADMIN],
  "/admin-area/profile": [UserRole.ADMIN, UserRole.SUPERADMIN],
  "/admin-area/settings": [UserRole.ADMIN, UserRole.SUPERADMIN],

  // Super Admin Area - Super admins only
  "/su-area": [UserRole.SUPERADMIN],
  "/su-area/courses": [UserRole.SUPERADMIN],
  "/su-area/progress": [UserRole.SUPERADMIN],
  "/su-area/profile": [UserRole.SUPERADMIN],
};

/**
 * Default redirect based on user role
 * Used after login or when accessing root protected routes
 */
export const ROLE_DEFAULT_ROUTE: Record<UserRole, string> = {
  [UserRole.USER]: "/member-area",
  [UserRole.TUTOR]: "/tutor-area",
  [UserRole.ADMIN]: "/admin-area",
  [UserRole.SUPERADMIN]: "/su-area",
};

/**
 * Check if a user has permission to access a route
 * Checks both exact matches and parent route permissions
 */
export function hasRouteAccess(
  userRole: string | undefined | null,
  pathname: string
): boolean {
  if (!userRole) return false;

  // Normalize the role to match enum
  const normalizedRole = userRole.toUpperCase() as UserRoleType;
  const role = UserRole[normalizedRole];

  if (!role) return false;

  // First, check for exact route match (most specific)
  if (ROUTE_ACCESS_MAP[pathname]) {
    return ROUTE_ACCESS_MAP[pathname].includes(role);
  }

  // Then check route prefixes (parent routes)
  // Sort by length descending to match most specific prefix first
  const sortedPrefixes = Object.keys(ROUTE_ACCESS_MAP).sort(
    (a, b) => b.length - a.length
  );

  for (const routePrefix of sortedPrefixes) {
    if (pathname.startsWith(routePrefix)) {
      const hasAccess = ROUTE_ACCESS_MAP[routePrefix].includes(role);

      // Log access check for debugging/security audit
      if (!hasAccess) {
        console.warn(
          `[RBAC] Access denied: "${role}" attempted to access "${pathname}" (matched prefix: "${routePrefix}")`
        );
      }

      return hasAccess;
    }
  }

  // If route is not protected, allow access
  return true;
}

/**
 * Get the appropriate redirect route for a user's role
 */
export function getDefaultRouteForRole(
  userRole: string | undefined | null
): string {
  if (!userRole) return "/";

  const normalizedRole = userRole.toUpperCase() as UserRoleType;
  const role = UserRole[normalizedRole];

  return role ? ROLE_DEFAULT_ROUTE[role] : "/";
}

/**
 * Check if a route is protected
 */
export function isProtectedRoute(pathname: string): boolean {
  return Object.keys(ROUTE_ACCESS_MAP).some((prefix) =>
    pathname.startsWith(prefix)
  );
}

/**
 * Get all roles that can access a specific route
 */
export function getAllowedRolesForRoute(pathname: string): UserRole[] {
  for (const [routePrefix, allowedRoles] of Object.entries(ROUTE_ACCESS_MAP)) {
    if (pathname.startsWith(routePrefix)) {
      return allowedRoles;
    }
  }
  return [];
}

/**
 * Validate if a role string is a valid UserRole
 */
export function isValidRole(role: string | undefined | null): boolean {
  if (!role) return false;
  const normalizedRole = role.toUpperCase();
  return Object.keys(UserRole).includes(normalizedRole);
}

/**
 * Get role hierarchy level (higher number = more privileged)
 */
export function getRoleLevel(role: string | undefined | null): number {
  if (!role) return 0;

  const normalizedRole = role.toUpperCase() as UserRoleType;
  const roleEnum = UserRole[normalizedRole];

  const hierarchy: Record<UserRole, number> = {
    [UserRole.USER]: 1,
    [UserRole.TUTOR]: 2,
    [UserRole.ADMIN]: 3,
    [UserRole.SUPERADMIN]: 4,
  };

  return hierarchy[roleEnum] || 0;
}

/**
 * Get the area/section a route belongs to
 */
export function getRouteArea(pathname: string): string | null {
  if (pathname.startsWith("/member-area")) return "member-area";
  if (pathname.startsWith("/tutor-area")) return "tutor-area";
  if (pathname.startsWith("/admin-area")) return "admin-area";
  if (pathname.startsWith("/su-area")) return "su-area";
  return null;
}

/**
 * Check if a route is a child route (not just the base area)
 */
export function isChildRoute(pathname: string): boolean {
  const area = getRouteArea(pathname);
  if (!area) return false;

  // Remove trailing slash for comparison
  const normalizedPath = pathname.replace(/\/$/, "");
  const areaPath = `/${area}`;

  return (
    normalizedPath !== areaPath && normalizedPath.startsWith(areaPath + "/")
  );
}

/**
 * Get all protected routes in the system
 */
export function getAllProtectedRoutes(): string[] {
  return Object.keys(ROUTE_ACCESS_MAP);
}

/**
 * Validate route access and return detailed result
 */
export function validateRouteAccess(
  userRole: string | undefined | null,
  pathname: string
): {
  allowed: boolean;
  reason?: string;
  requiredRoles?: UserRole[];
  userRoleLevel?: number;
  routeArea?: string | null;
} {
  const area = getRouteArea(pathname);
  const allowed = hasRouteAccess(userRole, pathname);
  const requiredRoles = getAllowedRolesForRoute(pathname);
  const userRoleLevel = getRoleLevel(userRole);

  if (!userRole) {
    return {
      allowed: false,
      reason: "User is not authenticated",
      requiredRoles,
      userRoleLevel: 0,
      routeArea: area,
    };
  }

  if (!allowed) {
    return {
      allowed: false,
      reason: `User role "${userRole}" does not have permission to access this route`,
      requiredRoles,
      userRoleLevel,
      routeArea: area,
    };
  }

  return {
    allowed: true,
    userRoleLevel,
    routeArea: area,
  };
}
