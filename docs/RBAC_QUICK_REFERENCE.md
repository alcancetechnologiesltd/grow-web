# RBAC Quick Reference Guide

## Quick Start

### Protecting a New Route

1. **Define route access in** [`lib/rbac.ts`](../lib/rbac.ts):

   ```typescript
   export const ROUTE_ACCESS_MAP: Record<string, UserRole[]> = {
     "/new-area": [UserRole.ADMIN, UserRole.SUPERADMIN],
   };
   ```

2. **Wrap layout with ProtectedRoute**:

   ```tsx
   import ProtectedRoute from "../components/ProtectedRoute";

   export default function NewAreaLayout({ children }) {
     return <ProtectedRoute>{children}</ProtectedRoute>;
   }
   ```

### Protecting an API Endpoint

**Option 1: Require Authentication Only**

```typescript
import { withAuth } from "@/lib/api-auth";

export const GET = withAuth(async (request, { user, token }) => {
  // user and token are guaranteed
  return NextResponse.json({ userId: user.id });
});
```

**Option 2: Require Specific Roles**

```typescript
import { withRoles } from "@/lib/api-auth";

export const GET = withRoles(
  ["ADMIN", "SUPERADMIN"],
  async (request, { user, token }) => {
    // Only ADMIN and SUPERADMIN can access
    return NextResponse.json({ data: "admin data" });
  }
);
```

## Role Hierarchy

```
SUPERADMIN (Level 4) ─── Can access: ALL areas
    │
ADMIN (Level 3) ──────── Can access: member, tutor, admin
    │
TUTOR (Level 2) ──────── Can access: member, tutor
    │
USER (Level 1) ───────── Can access: member only
```

## Route Access Matrix

| Route          | USER | TUTOR | ADMIN | SUPERADMIN |
| -------------- | ---- | ----- | ----- | ---------- |
| `/member-area` | ✅   | ✅    | ✅    | ✅         |
| `/tutor-area`  | ❌   | ✅    | ✅    | ✅         |
| `/admin-area`  | ❌   | ❌    | ✅    | ✅         |
| `/su-area`     | ❌   | ❌    | ❌    | ✅         |

## Common Patterns

### Check User Role in Component

```tsx
import { useAuth } from "@/app/contexts/AuthContext";
import { hasRouteAccess } from "@/lib/rbac";

function MyComponent() {
  const { user } = useAuth();

  const canAccessAdmin = hasRouteAccess(user?.role, "/admin-area");

  return <div>{canAccessAdmin && <AdminButton />}</div>;
}
```

### Get Default Route for User

```tsx
import { getDefaultRouteForRole } from "@/lib/rbac";

const defaultRoute = getDefaultRouteForRole(user?.role);
router.push(defaultRoute); // Sends user to appropriate dashboard
```

### Check Role Level

```tsx
import { getRoleLevel } from "@/lib/rbac";

const level = getRoleLevel(user?.role);
if (level >= 3) {
  // Admin or SuperAdmin
}
```

## API Response Codes

| Code  | Meaning      | When to Use                              |
| ----- | ------------ | ---------------------------------------- |
| `200` | Success      | Request succeeded                        |
| `401` | Unauthorized | No token or invalid token                |
| `403` | Forbidden    | Valid token but insufficient permissions |
| `500` | Server Error | Internal error occurred                  |

## Key Files Reference

| File                                                                        | Purpose                                             |
| --------------------------------------------------------------------------- | --------------------------------------------------- |
| [`lib/rbac.ts`](../lib/rbac.ts)                                             | Role definitions, route mappings, utility functions |
| [`lib/api-auth.ts`](../lib/api-auth.ts)                                     | API middleware for authentication and authorization |
| [`app/components/ProtectedRoute.tsx`](../app/components/ProtectedRoute.tsx) | Client-side route protection component              |
| [`app/unauthorized/page.tsx`](../app/unauthorized/page.tsx)                 | Unauthorized access error page                      |

## Example API Endpoints

See these files for working examples:

- [`app/api/admin/stats/route.ts`](../app/api/admin/stats/route.ts) - Admin-only endpoint
- [`app/api/tutor/courses/route.ts`](../app/api/tutor/courses/route.ts) - Tutor-level endpoint

## Testing Your Implementation

### Manual Test Checklist

```bash
# 1. Test unauthenticated access
# Navigate to /admin-area without logging in
# Expected: Redirect to login page

# 2. Test USER role
# Login as USER, try to access /tutor-area
# Expected: Redirect to /unauthorized

# 3. Test role hierarchy
# Login as ADMIN, access /member-area, /tutor-area, /admin-area
# Expected: All accessible
# Try /su-area
# Expected: Redirect to /unauthorized

# 4. Test API protection
curl -X GET http://localhost:3000/api/admin/stats
# Expected: 401 Unauthorized

# 5. Test with valid token
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Cookie: accessToken=YOUR_TOKEN"
# Expected: 403 if USER/TUTOR, 200 if ADMIN/SUPERADMIN
```

## Troubleshooting

### User Can't Access Expected Route

```typescript
// Debug by checking:
console.log("User:", user);
console.log("Role:", user?.role);
console.log("Has Access:", hasRouteAccess(user?.role, pathname));
```

### API Returns 401

1. Check if cookie is being sent
2. Verify token hasn't expired
3. Check API_KEY environment variable
4. Test `/api/users/me` endpoint

### API Returns 403

1. Verify user role: `console.log(user.role)`
2. Check required roles in `withRoles()`
3. Ensure role string matches exactly (case-sensitive)

## Security Reminders

⚠️ **Always:**

- Wrap protected layouts with `<ProtectedRoute>`
- Use `withAuth` or `withRoles` for API routes
- Validate on both client and server
- Use TypeScript enums for roles
- Log access denials for security auditing

⚠️ **Never:**

- Trust client-side checks alone
- Store tokens in localStorage
- Skip token verification
- Hardcode role strings
- Expose sensitive data client-side

## Need More Help?

- **Implementation Details**: See [RBAC.md](./RBAC.md)
- **Security Guidelines**: See [SECURITY.md](./SECURITY.md)
- **API Examples**: Check `/app/api/admin/` and `/app/api/tutor/` directories
