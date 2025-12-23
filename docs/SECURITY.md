# Security & Access Control Guide

## Overview

This document outlines the security measures implemented in the Grow Web application to prevent broken access control and ensure proper role-based security.

## Threat Model

### Potential Attack Vectors

1. **Broken Access Control** (OWASP Top 10 #1)

   - Unauthorized route access
   - API endpoint abuse
   - Privilege escalation
   - Direct object reference

2. **Authentication Bypass**

   - Token manipulation
   - Session hijacking
   - Cookie theft

3. **Authorization Failures**
   - Role manipulation
   - Permission bypass
   - Horizontal privilege escalation

## Security Implementation

### 1. Defense in Depth

Our security model implements multiple layers:

```
┌─────────────────────────────────────┐
│   Layer 1: Client-Side Protection   │ ← ProtectedRoute Component
├─────────────────────────────────────┤
│   Layer 2: Server-Side Validation   │ ← API Auth Middleware
├─────────────────────────────────────┤
│   Layer 3: Backend Authorization    │ ← Backend API validation
├─────────────────────────────────────┤
│   Layer 4: Database Constraints      │ ← DB-level permissions
└─────────────────────────────────────┘
```

**Why multiple layers?**

- Client-side protection provides UX and prevents accidental access
- Server-side validation prevents malicious access attempts
- Backend validation ensures data integrity
- Database constraints are the last line of defense

### 2. Authentication Security

#### Token Management

✅ **Secure Practices Implemented:**

- HTTP-only cookies prevent XSS attacks
- SameSite=Lax prevents CSRF attacks
- Secure flag in production enforces HTTPS
- 7-day token expiration limits exposure

```typescript
// From login route
response.cookies.set("accessToken", token, {
  httpOnly: true, // Cannot be accessed by JavaScript
  secure: process.env.NODE_ENV === "production", // HTTPS only in prod
  sameSite: "lax", // CSRF protection
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: "/",
});
```

#### Token Verification

Every protected API route verifies tokens:

```typescript
// lib/api-auth.ts
export async function verifyAuth() {
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) return { user: null, token: null };

  // Verify with backend
  const response = await fetch(`${API_BASE}/api/v1/users/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) return { user: null, token: null };

  return { user: await response.json(), token: accessToken };
}
```

### 3. Authorization Security

#### Role-Based Access Control (RBAC)

**Centralized Role Definitions:**

```typescript
// lib/rbac.ts
export enum UserRole {
  USER = "USER", // Level 1
  TUTOR = "TUTOR", // Level 2
  ADMIN = "ADMIN", // Level 3
  SUPERADMIN = "SUPERADMIN", // Level 4
}
```

**Route Access Mapping:**

```typescript
export const ROUTE_ACCESS_MAP: Record<string, UserRole[]> = {
  "/member-area": [
    UserRole.USER,
    UserRole.TUTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  ],
  "/tutor-area": [UserRole.TUTOR, UserRole.ADMIN, UserRole.SUPERADMIN],
  "/admin-area": [UserRole.ADMIN, UserRole.SUPERADMIN],
  "/su-area": [UserRole.SUPERADMIN],
};
```

#### Client-Side Protection

The `ProtectedRoute` component enforces access control:

```tsx
// app/components/ProtectedRoute.tsx
export default function ProtectedRoute({ children }) {
  // 1. Check if route is protected
  if (!isProtectedRoute(pathname)) return children;

  // 2. Check authentication
  if (!token || !user) {
    router.push(`/?redirect=${encodeURIComponent(pathname)}`);
    return null;
  }

  // 3. Check role-based access
  if (!hasRouteAccess(user.role, pathname)) {
    router.push("/unauthorized");
    return null;
  }

  // 4. Render protected content
  return children;
}
```

#### Server-Side Protection

API routes use middleware for protection:

```typescript
// Example: Admin-only endpoint
export const GET = withRoles(
  ["ADMIN", "SUPERADMIN"],
  async (request, { user, token }) => {
    // Only ADMIN and SUPERADMIN can reach this code
    return NextResponse.json({ data: "sensitive data" });
  }
);
```

## Security Best Practices

### ✅ DO's

1. **Always wrap protected layouts with ProtectedRoute**

   ```tsx
   export default function ProtectedLayout({ children }) {
     return <ProtectedRoute>{children}</ProtectedRoute>;
   }
   ```

2. **Always use withAuth or withRoles for API routes**

   ```typescript
   export const GET = withAuth(async (request, { user, token }) => {
     // Protected logic
   });
   ```

3. **Validate user role on every request**

   ```typescript
   const hasAccess = hasRouteAccess(user.role, pathname);
   ```

4. **Log security events**

   ```typescript
   console.warn(`Access denied: User "${user.role}" attempted "${pathname}"`);
   ```

5. **Use TypeScript for type safety**
   ```typescript
   function checkRole(role: UserRole) {
     /* ... */
   }
   ```

### ❌ DON'Ts

1. **Never trust client-side checks alone**

   ```typescript
   // BAD - Client can bypass this
   if (user.role === "ADMIN") {
     // Show admin content
   }

   // GOOD - Server validates
   export const GET = withRoles(["ADMIN"], handler);
   ```

2. **Never expose tokens in URLs or localStorage**

   ```typescript
   // BAD
   localStorage.setItem("token", token);

   // GOOD - HTTP-only cookie
   response.cookies.set("accessToken", token, { httpOnly: true });
   ```

3. **Never skip token verification**

   ```typescript
   // BAD
   export async function GET(request) {
     // No auth check - anyone can access
   }

   // GOOD
   export const GET = withAuth(async (request, { user }) => {
     // User is verified
   });
   ```

4. **Never hardcode role strings**

   ```typescript
   // BAD
   if (user.role === "admin") {
   }

   // GOOD
   if (user.role === UserRole.ADMIN) {
   }
   ```

5. **Never store sensitive data client-side**

   ```typescript
   // BAD
   const apiKey = localStorage.getItem("apiKey");

   // GOOD - Keep API keys server-side only
   ```

## Common Attack Scenarios & Mitigations

### Scenario 1: Unauthorized Route Access

**Attack:** User manually navigates to `/admin-area` without permission

**Defense:**

1. ProtectedRoute checks authentication → Redirects to login
2. If authenticated, checks role → Redirects to /unauthorized
3. Access attempt is logged

### Scenario 2: API Endpoint Abuse

**Attack:** User calls `/api/admin/stats` directly via Postman

**Defense:**

1. withRoles middleware checks token → Returns 401 if missing
2. Verifies token with backend → Returns 401 if invalid
3. Checks user role → Returns 403 if insufficient permissions

### Scenario 3: Token Manipulation

**Attack:** User modifies cookie value to impersonate admin

**Defense:**

1. Backend verifies token signature → Invalid tokens rejected
2. Token includes user ID → Cannot impersonate others
3. HTTP-only cookie → Cannot be modified by JavaScript

### Scenario 4: Privilege Escalation

**Attack:** USER attempts to access ADMIN resources

**Defense:**

1. hasRouteAccess function checks ROUTE_ACCESS_MAP
2. User role doesn't match required roles
3. Access denied, user redirected
4. Attempt logged for security audit

### Scenario 5: Direct Object Reference

**Attack:** User tries to access `/api/users/123` (not their ID)

**Defense:**

```typescript
export const GET = withAuth(async (request, { user }) => {
  const userId = request.nextUrl.pathname.split("/").pop();

  // Prevent access to other users' data
  if (userId !== user.id && user.role !== "ADMIN") {
    return forbiddenResponse("Cannot access other users' data");
  }

  // Proceed with authorized request
});
```

## Security Testing

### Manual Testing Checklist

- [ ] Unauthenticated user cannot access any protected route
- [ ] USER cannot access tutor/admin/su areas
- [ ] TUTOR cannot access admin/su areas
- [ ] ADMIN cannot access su area
- [ ] SUPERADMIN can access all areas
- [ ] Modifying cookies doesn't grant access
- [ ] Invalid tokens are rejected
- [ ] Expired tokens are rejected
- [ ] API endpoints return proper status codes (401, 403)
- [ ] Unauthorized page displays correctly
- [ ] Login redirects preserve return URL

### Automated Testing (Future)

```typescript
// Example test case
describe("RBAC Security", () => {
  it("should deny USER access to admin routes", async () => {
    const token = await getUserToken("USER");
    const response = await fetch("/api/admin/stats", {
      headers: { Cookie: `accessToken=${token}` },
    });
    expect(response.status).toBe(403);
  });
});
```

## Security Monitoring

### What to Monitor

1. **Failed Authentication Attempts**

   - Multiple failures from same IP
   - Unusual login times/locations

2. **Authorization Failures**

   - Users attempting to access unauthorized routes
   - Role-based access denials

3. **Token Issues**
   - Expired tokens
   - Invalid tokens
   - Suspicious token patterns

### Logging Implementation

```typescript
// Enhanced logging for security events
console.warn({
  event: "ACCESS_DENIED",
  user: user.id,
  role: user.role,
  attemptedRoute: pathname,
  timestamp: new Date().toISOString(),
  ip: request.headers.get("x-forwarded-for"),
});
```

## Incident Response

### If Unauthorized Access is Detected

1. **Immediate Actions:**

   - Revoke compromised tokens
   - Lock affected accounts
   - Review access logs

2. **Investigation:**

   - Identify attack vector
   - Assess data exposure
   - Document timeline

3. **Remediation:**

   - Patch vulnerabilities
   - Update security measures
   - Notify affected users

4. **Prevention:**
   - Update security documentation
   - Add automated tests
   - Enhance monitoring

## Compliance Considerations

### GDPR / Data Protection

- User data is encrypted in transit (HTTPS)
- Tokens expire automatically
- Users can delete their accounts (DELETE /api/users/me)
- Access logs help with audit requirements

### OWASP Top 10

| Risk                                            | Mitigation                                         |
| ----------------------------------------------- | -------------------------------------------------- |
| A01: Broken Access Control                      | Multi-layer RBAC, route protection, API middleware |
| A02: Cryptographic Failures                     | HTTPS, HTTP-only cookies, secure tokens            |
| A07: Identification and Authentication Failures | Token verification, secure session management      |

## Security Updates

### Version History

- **v1.0** (Current) - Initial RBAC implementation with 4 roles
- Planned: Fine-grained permissions, audit logging, MFA support

### Reporting Security Issues

If you discover a security vulnerability:

1. Do NOT create a public issue
2. Email security team privately
3. Include detailed reproduction steps
4. Allow time for patch before disclosure

## Resources

- [OWASP Access Control Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html)
- [Next.js Security Best Practices](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
- Internal: [RBAC.md](./RBAC.md) - Implementation guide
