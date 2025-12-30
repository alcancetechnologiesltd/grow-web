# Enhanced RBAC Testing Guide

## Overview

This guide provides comprehensive testing procedures for the enhanced Role-Based Access Control (RBAC) system that now protects all child routes within each area.

## What's New

### Enhanced Protection

1. **Explicit Child Route Protection** - All child routes are now explicitly defined in `ROUTE_ACCESS_MAP`
2. **Middleware Layer** - Server-side middleware added for authentication checking
3. **Enhanced Logging** - Detailed access logs for debugging and security auditing
4. **Route Validation** - Comprehensive validation with detailed error reporting

### Protected Routes

#### Member Area (USER, TUTOR, ADMIN, SUPERADMIN)

- `/member-area`
- `/member-area/users-courses`
- `/member-area/progress`
- `/member-area/profile`
- `/member-area/settings`

#### Tutor Area (TUTOR, ADMIN, SUPERADMIN)

- `/tutor-area`
- `/tutor-area/courses`
- `/tutor-area/progress`
- `/tutor-area/profile`
- `/tutor-area/settings`

#### Admin Area (ADMIN, SUPERADMIN)

- `/admin-area`
- `/admin-area/courses`
- `/admin-area/progress`
- `/admin-area/profile`
- `/admin-area/settings`

#### Super Admin Area (SUPERADMIN only)

- `/su-area`
- `/su-area/courses`
- `/su-area/progress`
- `/su-area/profile`

## Testing Layers

The RBAC system now has THREE layers of protection:

```
Layer 1: Middleware (middleware.ts)
   ↓ Checks: Authentication token exists

Layer 2: ProtectedRoute Component (client-side)
   ↓ Checks: Token validity + Role permissions

Layer 3: API Middleware (lib/api-auth.ts)
   ↓ Checks: Token validity + Role permissions for API routes
```

## Manual Testing Procedures

### Test Setup

Create test accounts with the following roles:

- Test User 1: Role = `USER`
- Test User 2: Role = `TUTOR`
- Test User 3: Role = `ADMIN`
- Test User 4: Role = `SUPERADMIN`

### Test Case 1: Unauthenticated Access

**Objective:** Verify that unauthenticated users cannot access any protected routes.

| Step | Action                                   | Expected Result                                     |
| ---- | ---------------------------------------- | --------------------------------------------------- |
| 1    | Clear browser cookies and localStorage   | Session cleared                                     |
| 2    | Navigate to `/member-area`               | Redirect to `/?redirect=/member-area`               |
| 3    | Navigate to `/member-area/users-courses` | Redirect to `/?redirect=/member-area/users-courses` |
| 4    | Navigate to `/tutor-area/settings`       | Redirect to `/?redirect=/tutor-area/settings`       |
| 5    | Navigate to `/admin-area`                | Redirect to `/?redirect=/admin-area`                |
| 6    | Navigate to `/su-area/profile`           | Redirect to `/?redirect=/su-area/profile`           |

**Console Logs to Expect:**

```
[Middleware] Blocked unauthenticated access to protected route: /member-area
[RBAC] Unauthenticated access attempt to protected route: /member-area
```

### Test Case 2: USER Role Access

**Objective:** Verify USER can only access member-area routes.

| Step | Route                        | Expected Result                |
| ---- | ---------------------------- | ------------------------------ |
| 1    | `/member-area`               | ✅ Access granted              |
| 2    | `/member-area/users-courses` | ✅ Access granted              |
| 3    | `/member-area/progress`      | ✅ Access granted              |
| 4    | `/member-area/profile`       | ✅ Access granted              |
| 5    | `/member-area/settings`      | ✅ Access granted              |
| 6    | `/tutor-area`                | ❌ Redirect to `/unauthorized` |
| 7    | `/tutor-area/courses`        | ❌ Redirect to `/unauthorized` |
| 8    | `/admin-area`                | ❌ Redirect to `/unauthorized` |
| 9    | `/admin-area/settings`       | ❌ Redirect to `/unauthorized` |
| 10   | `/su-area`                   | ❌ Redirect to `/unauthorized` |

**Console Logs for Denied Access:**

```
[RBAC] Access denied: {
  pathname: "/tutor-area",
  userRole: "USER",
  userRoleLevel: 1,
  requiredRoles: ["TUTOR", "ADMIN", "SUPERADMIN"],
  reason: "User role \"USER\" does not have permission to access this route"
}
```

### Test Case 3: TUTOR Role Access

**Objective:** Verify TUTOR can access member-area and tutor-area routes.

| Step | Route                        | Expected Result                |
| ---- | ---------------------------- | ------------------------------ |
| 1    | `/member-area`               | ✅ Access granted              |
| 2    | `/member-area/users-courses` | ✅ Access granted              |
| 3    | `/tutor-area`                | ✅ Access granted              |
| 4    | `/tutor-area/courses`        | ✅ Access granted              |
| 5    | `/tutor-area/progress`       | ✅ Access granted              |
| 6    | `/tutor-area/profile`        | ✅ Access granted              |
| 7    | `/tutor-area/settings`       | ✅ Access granted              |
| 8    | `/admin-area`                | ❌ Redirect to `/unauthorized` |
| 9    | `/admin-area/courses`        | ❌ Redirect to `/unauthorized` |
| 10   | `/su-area`                   | ❌ Redirect to `/unauthorized` |

### Test Case 4: ADMIN Role Access

**Objective:** Verify ADMIN can access member, tutor, and admin areas.

| Step | Route                   | Expected Result                |
| ---- | ----------------------- | ------------------------------ |
| 1    | `/member-area/settings` | ✅ Access granted              |
| 2    | `/tutor-area/courses`   | ✅ Access granted              |
| 3    | `/admin-area`           | ✅ Access granted              |
| 4    | `/admin-area/courses`   | ✅ Access granted              |
| 5    | `/admin-area/progress`  | ✅ Access granted              |
| 6    | `/admin-area/profile`   | ✅ Access granted              |
| 7    | `/admin-area/settings`  | ✅ Access granted              |
| 8    | `/su-area`              | ❌ Redirect to `/unauthorized` |
| 9    | `/su-area/courses`      | ❌ Redirect to `/unauthorized` |

### Test Case 5: SUPERADMIN Role Access

**Objective:** Verify SUPERADMIN can access ALL areas.

| Step | Route                        | Expected Result   |
| ---- | ---------------------------- | ----------------- |
| 1    | `/member-area/users-courses` | ✅ Access granted |
| 2    | `/tutor-area/settings`       | ✅ Access granted |
| 3    | `/admin-area/profile`        | ✅ Access granted |
| 4    | `/su-area`                   | ✅ Access granted |
| 5    | `/su-area/courses`           | ✅ Access granted |
| 6    | `/su-area/progress`          | ✅ Access granted |
| 7    | `/su-area/profile`           | ✅ Access granted |

### Test Case 6: API Endpoint Protection

**Objective:** Verify API endpoints enforce role-based access.

#### Setup: Use browser DevTools or curl

**Test 6.1: No Authentication**

```bash
curl -X GET http://localhost:3000/api/admin/stats
```

**Expected:** 401 Unauthorized

**Test 6.2: USER attempts admin endpoint**

```bash
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Cookie: accessToken=USER_TOKEN"
```

**Expected:** 403 Forbidden

```json
{
  "error": "Forbidden: Insufficient permissions",
  "requiredRoles": ["ADMIN", "SUPERADMIN"],
  "userRole": "USER"
}
```

**Test 6.3: ADMIN accesses admin endpoint**

```bash
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Cookie: accessToken=ADMIN_TOKEN"
```

**Expected:** 200 OK with data

**Test 6.4: TUTOR accesses tutor endpoint**

```bash
curl -X GET http://localhost:3000/api/tutor/courses \
  -H "Cookie: accessToken=TUTOR_TOKEN"
```

**Expected:** 200 OK with data

### Test Case 7: Middleware Edge Cases

**Objective:** Verify middleware handles edge cases correctly.

| Test | Action                               | Expected Result          |
| ---- | ------------------------------------ | ------------------------ |
| 7.1  | Access `/images/logo.png`            | Allow (static asset)     |
| 7.2  | Access `/_next/static/...`           | Allow (Next.js internal) |
| 7.3  | Access `/`                           | Allow (public route)     |
| 7.4  | Access `/auth/login`                 | Allow (public route)     |
| 7.5  | Access `/unauthorized`               | Allow (error page)       |
| 7.6  | Access `/api/auth/login`             | Allow (public API)       |
| 7.7  | Access `/api/users/me` without token | Block (401)              |

### Test Case 8: Direct URL Navigation

**Objective:** Verify protection works even when users directly type URLs.

1. Login as USER
2. Manually type in address bar: `http://localhost:3000/admin-area/settings`
3. Press Enter
4. **Expected:** Immediately redirect to `/unauthorized`
5. **Console:** Should show access denied log

### Test Case 9: Browser Back Button

**Objective:** Verify protection persists through navigation.

1. Login as USER
2. Visit `/member-area/users-courses` (should work)
3. Manually navigate to `/admin-area` (should redirect)
4. Click browser back button
5. **Expected:** Should return to `/member-area/users-courses`
6. Try forward button
7. **Expected:** Should redirect to `/unauthorized` again

### Test Case 10: Token Expiration

**Objective:** Verify system handles expired tokens.

1. Login and access protected route
2. Manually delete `accessToken` cookie (using DevTools)
3. Try to navigate to different page in same area
4. **Expected:** Redirect to login page
5. **Console:** Should show authentication failure

## Automated Testing

### Using Browser DevTools

Open Console and run:

```javascript
// Test route access for current user
async function testRouteAccess(routes) {
  for (const route of routes) {
    try {
      const response = await fetch(route, { redirect: "manual" });
      console.log(`${route}: ${response.status} ${response.type}`);
    } catch (error) {
      console.error(`${route}: Error`, error);
    }
  }
}

// Test member area routes
testRouteAccess([
  "/member-area",
  "/member-area/users-courses",
  "/member-area/progress",
  "/member-area/profile",
  "/member-area/settings",
]);
```

### Expected Console Output

**Development Mode (USER role):**

```
[ProtectedRoute] Checking access: {
  pathname: "/member-area/users-courses",
  routeArea: "member-area",
  isChildRoute: true,
  userRole: "USER",
  hasToken: true
}

[RBAC] Access granted: {
  pathname: "/member-area/users-courses",
  routeArea: "member-area",
  isChildRoute: true,
  userRole: "USER",
  userRoleLevel: 1
}
```

**When Access Denied:**

```
[RBAC] Access denied: {
  pathname: "/admin-area/settings",
  routeArea: "admin-area",
  isChildRoute: true,
  userRole: "USER",
  userRoleLevel: 1,
  requiredRoles: ["ADMIN", "SUPERADMIN"],
  reason: "User role \"USER\" does not have permission to access this route",
  timestamp: "2025-12-23T..."
}
```

## Security Verification

### Check for Common Vulnerabilities

1. **Session Fixation**

   - Clear cookies, login, verify new token is issued

2. **CSRF Protection**

   - Cookies use `SameSite=Lax`
   - Verify cross-origin requests are blocked

3. **XSS Protection**

   - Token stored in HTTP-only cookie
   - Cannot be accessed via JavaScript

4. **Broken Access Control**
   - All routes properly protected ✅
   - Child routes cannot be bypassed ✅
   - Direct URL access blocked ✅

## Performance Testing

### Check Loading Times

1. Measure time from route change to content display
2. **Target:** < 200ms for access check
3. Use React DevTools Profiler

### Check for Unnecessary Re-renders

1. Navigate between child routes
2. Verify ProtectedRoute doesn't re-mount unnecessarily
3. Check `useEffect` dependencies

## Troubleshooting

### Issue: User sees loading screen indefinitely

**Cause:** Token verification stuck or failed
**Solution:** Check console for errors, verify API_KEY is set

### Issue: Valid user redirected to unauthorized

**Cause:** Role mismatch or misconfigured ROUTE_ACCESS_MAP
**Solution:**

```javascript
// Check user role
console.log("User role:", user?.role);

// Check route mapping
import { getAllowedRolesForRoute } from "@/lib/rbac";
console.log(getAllowedRolesForRoute("/tutor-area/courses"));
```

### Issue: Middleware blocking legitimate requests

**Cause:** Route not in PUBLIC_ROUTES list
**Solution:** Add route to PUBLIC_ROUTES in middleware.ts

## Success Criteria

All tests pass when:

- ✅ Unauthenticated users cannot access any protected route
- ✅ USER can only access member-area routes (all child routes)
- ✅ TUTOR can access member and tutor areas (all child routes)
- ✅ ADMIN can access member, tutor, and admin areas (all child routes)
- ✅ SUPERADMIN can access all areas (all child routes)
- ✅ API endpoints enforce role requirements
- ✅ Direct URL access is blocked
- ✅ Browser navigation is secured
- ✅ Logs show detailed access information
- ✅ No console errors during normal operation

## Next Steps After Testing

1. Document any issues found
2. Update ROUTE_ACCESS_MAP if new routes added
3. Review security logs for patterns
4. Consider implementing audit logging to database
5. Set up monitoring for unauthorized access attempts
