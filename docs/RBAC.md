# Role-Based Access Control (RBAC) Documentation

## Overview

The Grow Web application implements a comprehensive Role-Based Access Control (RBAC) system to ensure secure access to different areas of the application based on user roles.

## User Roles

The system supports four distinct roles, each with specific permissions:

### 1. USER (Level 1)

- **Access**: Member Area only
- **Description**: Standard users who can access courses and learning materials
- **Default Route**: `/member-area`

### 2. TUTOR (Level 2)

- **Access**: Member Area, Tutor Area
- **Description**: Instructors who can manage courses and student progress
- **Default Route**: `/tutor-area`

### 3. ADMIN (Level 3)

- **Access**: Member Area, Tutor Area, Admin Area
- **Description**: Administrators who can manage users, courses, and system settings
- **Default Route**: `/admin-area`

### 4. SUPERADMIN (Level 4)

- **Access**: All Areas (Member, Tutor, Admin, SuperAdmin)
- **Description**: Super administrators with full system access
- **Default Route**: `/su-area`

## Route Protection

### Protected Areas

| Route Prefix   | Allowed Roles                  | Description                  |
| -------------- | ------------------------------ | ---------------------------- |
| `/member-area` | USER, TUTOR, ADMIN, SUPERADMIN | Member dashboard and courses |
| `/tutor-area`  | TUTOR, ADMIN, SUPERADMIN       | Tutor management interface   |
| `/admin-area`  | ADMIN, SUPERADMIN              | Administrative controls      |
| `/su-area`     | SUPERADMIN                     | Super admin controls         |

### Access Control Flow

```
1. User attempts to access protected route
   ↓
2. ProtectedRoute component checks authentication
   ↓
3. If not authenticated → Redirect to login with return URL
   ↓
4. If authenticated → Check user role against route requirements
   ↓
5. If authorized → Render protected content
   ↓
6. If unauthorized → Redirect to /unauthorized page
```

## Implementation

### Client-Side Protection

All protected areas use the `ProtectedRoute` component wrapper:

```tsx
// Example: member-area/layout.tsx
import ProtectedRoute from "../components/ProtectedRoute";

export default function MemberLayout({ children }: MemberLayoutProps) {
  return <ProtectedRoute>{/* Layout content */}</ProtectedRoute>;
}
```

### Server-Side Protection (API Routes)

API routes can use middleware functions for protection:

```typescript
// Example: Protected API route
import { withAuth } from "@/lib/api-auth";

export const GET = withAuth(async (request, { user, token }) => {
  // user and token are guaranteed to exist
  return NextResponse.json({ data: "protected data" });
});
```

```typescript
// Example: Role-specific API route
import { withRoles } from "@/lib/api-auth";

export const POST = withRoles(
  ["ADMIN", "SUPERADMIN"],
  async (request, { user, token }) => {
    // Only ADMIN and SUPERADMIN can access
    return NextResponse.json({ data: "admin data" });
  }
);
```

## Key Files

### Core RBAC Files

1. **`/lib/rbac.ts`**

   - Role definitions and enums
   - Route access mapping
   - Role validation utilities
   - Permission checking functions

2. **`/lib/api-auth.ts`**

   - Server-side authentication middleware
   - Token verification
   - Role-based API protection

3. **`/app/components/ProtectedRoute.tsx`**

   - Client-side route protection HOC
   - Authentication verification
   - Automatic redirects

4. **`/app/unauthorized/page.tsx`**
   - Unauthorized access page
   - User-friendly error handling
   - Navigation options based on role

### Layout Files

- `/app/member-area/layout.tsx` - Protected for all authenticated users
- `/app/tutor-area/layout.tsx` - Protected for TUTOR and above
- `/app/admin-area/layout.tsx` - Protected for ADMIN and above
- `/app/su-area/layout.tsx` - Protected for SUPERADMIN only

## Security Features

### 1. Defense in Depth

- Both client-side and server-side validation
- Token-based authentication
- HTTP-only cookies for token storage

### 2. Automatic Redirects

- Unauthenticated users → Login page with return URL
- Unauthorized users → Unauthorized page with helpful actions
- Successful login → Role-appropriate dashboard

### 3. Role Hierarchy

- Higher roles inherit lower role permissions
- SUPERADMIN can access all areas
- Clear role level system (1-4)

### 4. Access Logging

- Failed access attempts are logged to console
- Includes attempted route and user role
- Helps identify security issues

## Usage Examples

### Adding a New Protected Route

1. Define the route in `ROUTE_ACCESS_MAP`:

```typescript
// lib/rbac.ts
export const ROUTE_ACCESS_MAP: Record<string, UserRole[]> = {
  // ... existing routes
  "/new-protected-area": [UserRole.ADMIN, UserRole.SUPERADMIN],
};
```

2. Create the layout with ProtectedRoute:

```tsx
// app/new-protected-area/layout.tsx
import ProtectedRoute from "../components/ProtectedRoute";

export default function NewProtectedLayout({ children }) {
  return <ProtectedRoute>{/* Your layout */}</ProtectedRoute>;
}
```

### Creating Protected API Endpoints

```typescript
// app/api/admin/users/route.ts
import { withRoles } from "@/lib/api-auth";
import { NextRequest, NextResponse } from "next/server";

export const GET = withRoles(
  ["ADMIN", "SUPERADMIN"],
  async (request, { user, token }) => {
    // Your admin-only logic here
    return NextResponse.json({ users: [] });
  }
);
```

### Checking Permissions in Components

```tsx
import { useAuth } from "@/app/contexts/AuthContext";
import { hasRouteAccess, getRoleLevel } from "@/lib/rbac";

function MyComponent() {
  const { user } = useAuth();

  // Check if user can access a specific route
  const canAccessAdmin = hasRouteAccess(user?.role, "/admin-area");

  // Check role level
  const roleLevel = getRoleLevel(user?.role);
  const isAdminOrAbove = roleLevel >= 3;

  return <div>{canAccessAdmin && <AdminButton />}</div>;
}
```

## Testing RBAC

### Manual Testing Checklist

1. **Authentication Tests**

   - [ ] Unauthenticated user cannot access protected routes
   - [ ] Unauthenticated user is redirected to login
   - [ ] Return URL is preserved after login

2. **Role-Based Access Tests**

   - [ ] USER can access /member-area
   - [ ] USER cannot access /tutor-area, /admin-area, /su-area
   - [ ] TUTOR can access /member-area and /tutor-area
   - [ ] TUTOR cannot access /admin-area, /su-area
   - [ ] ADMIN can access /member-area, /tutor-area, /admin-area
   - [ ] ADMIN cannot access /su-area
   - [ ] SUPERADMIN can access all areas

3. **Unauthorized Access Tests**

   - [ ] Unauthorized access shows /unauthorized page
   - [ ] Unauthorized page displays correct user role
   - [ ] Navigation options work correctly

4. **API Protection Tests**
   - [ ] Protected API routes require authentication
   - [ ] Role-specific API routes check permissions
   - [ ] API returns appropriate error codes (401, 403)

### Testing with Different Roles

To test different roles, you'll need test accounts with different role assignments in your backend system.

## Troubleshooting

### User Cannot Access Expected Route

1. Check user role in AuthContext: `console.log(user?.role)`
2. Verify role matches exactly (case-sensitive in backend)
3. Check ROUTE_ACCESS_MAP includes the role
4. Verify user token is valid

### Redirect Loop

1. Check if user role exists and is valid
2. Ensure default route for role is accessible
3. Verify token is being stored correctly
4. Check for circular redirects in ProtectedRoute logic

### API Returns 401/403

1. Verify accessToken cookie exists
2. Check token hasn't expired
3. Verify API_KEY is configured
4. Ensure user role matches required roles

## Best Practices

1. **Always use ProtectedRoute** for client-side route protection
2. **Always use withAuth/withRoles** for API route protection
3. **Never trust client-side checks alone** - always validate on server
4. **Log security events** for audit trails
5. **Test with different roles** before deploying
6. **Keep role definitions centralized** in rbac.ts
7. **Use TypeScript enums** for type safety
8. **Document role changes** in this file

## Future Enhancements

- [ ] Fine-grained permissions (e.g., read-only vs. read-write)
- [ ] Time-based access restrictions
- [ ] IP-based access controls
- [ ] Audit logging to database
- [ ] Role assignment UI for admins
- [ ] Dynamic permission checking based on resource ownership
