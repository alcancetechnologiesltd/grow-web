# Global 401 Error Handling Implementation

## Overview

This document describes the global 401 (Unauthorized) error handling system implemented across all protected areas of the application (member-area, admin-area, tutor-area, su-area).

## Problem Statement

When a user's session expires or becomes invalid (e.g., token expiration, account logged in from another device), API requests return a 401 Unauthorized response. Without proper handling, this leads to:

- Inconsistent UI states showing error messages
- Users stuck on pages with invalid sessions
- Poor user experience with no clear path to re-authenticate

## Solution Architecture

### Global HTTP Interceptor

The solution implements a **single global layer** that intercepts all 401 responses at the `fetch` API level.

**Location**: [app/Providers.tsx](app/Providers.tsx)

```typescript
// Patch global fetch to intercept 401 responses
const patchedFetch = async (...args) => {
  const res = await originalFetch(...args);
  if (res && res.status === 401 && !isRedirecting) {
    // Get current page for redirect query parameter
    const currentPath = window.location.pathname + window.location.search;

    // Emit event to trigger logout and redirect
    window.dispatchEvent(
      new CustomEvent("auth:unauthorized", {
        detail: {
          shouldRedirect: true,
          redirectPath: shouldAddRedirect ? currentPath : undefined,
        },
      })
    );

    isRedirecting = true;
  }
  return res;
};
```

### Authentication State Management

The global event is handled by the `AuthContext` which performs the following actions:

**Location**: [app/contexts/AuthContext.tsx](app/contexts/AuthContext.tsx)

1. **Clear Local Session**

   - Remove `token` and `user` from React state
   - Remove `grow_auth` from localStorage
   - Clear `accessToken` cookie

2. **Redirect to Login**
   - Use `window.location.replace()` for hard redirect (no back navigation)
   - Include redirect query parameter for post-login recovery
   - Example: `/auth/login?redirect=/member-area/courses`

```typescript
useEffect(() => {
  const handler = (e: CustomEvent) => {
    // Clear authentication state
    setToken(null);
    setUser(null);
    localStorage.removeItem("grow_auth");
    document.cookie = `accessToken=; Path=/; Max-Age=0; SameSite=Lax`;

    // Redirect to login
    if (detail.shouldRedirect) {
      const loginUrl = detail.redirectPath
        ? `/auth/login?redirect=${encodeURIComponent(detail.redirectPath)}`
        : "/auth/login";
      window.location.replace(loginUrl);
    }
  };

  window.addEventListener("auth:unauthorized", handler);
  return () => window.removeEventListener("auth:unauthorized", handler);
}, []);
```

### Post-Login Redirect Recovery

After successful authentication, users are redirected back to their intended destination.

**Location**: [lib/enrollment-intent.ts](lib/enrollment-intent.ts)

The `getPostAuthRedirect()` function checks for redirect sources in priority order:

1. **Redirect Query Parameter** (highest priority)

   - From 401 unauthorized redirects
   - Example: `?redirect=/member-area/progress`

2. **Enrollment Intent**

   - From course enrollment flow
   - Stored in sessionStorage

3. **Default Redirect**
   - Fallback to `/member-area`

```typescript
export function getPostAuthRedirect(defaultRedirect = "/member-area"): string {
  // Check redirect query parameter
  const urlParams = new URLSearchParams(window.location.search);
  const redirectParam = urlParams.get("redirect");
  if (redirectParam) return redirectParam;

  // Check enrollment intent
  const intent = getEnrollmentIntent();
  return intent || defaultRedirect;
}
```

## Implementation Rules

### ✅ DO

1. **Let the global handler manage all 401 responses**

   - No custom 401 checks in individual pages/components
   - Trust that the global interceptor will catch all 401s

2. **Handle other error statuses locally**

   ```typescript
   if (!res.ok) {
     throw new Error(`Failed to fetch: ${res.statusText}`);
   }
   ```

3. **Check for token before making requests**
   ```typescript
   if (!token) {
     setError("Authentication required");
     return;
   }
   ```

### ❌ DON'T

1. **Don't implement custom 401 handling**

   ```typescript
   // ❌ Bad - Don't do this
   if (res.status === 401) {
     openLogin();
     throw new Error("Unauthorized");
   }
   ```

2. **Don't show error toasts before redirecting**

   - The redirect should be immediate and clean
   - No intermediate error states

3. **Don't use router.push() for 401 redirects**
   - Use `window.location.replace()` for hard redirect
   - Prevents back navigation to unauthorized pages

## Benefits

### 1. Single Source of Truth

- All 401 handling lives in one place ([Providers.tsx](app/Providers.tsx))
- Easy to maintain and update

### 2. Consistent User Experience

- Immediate, clean transition to login page
- No confusing error messages or stuck states
- Predictable authentication flow

### 3. Automatic Session Recovery

- Users can return to their intended page after login
- No loss of navigation context

### 4. Prevents Multiple Redirects

- Uses `isRedirecting` flag to ensure only one redirect happens
- Even if multiple API calls fail simultaneously

### 5. Reduced Boilerplate

- Individual pages don't need 401 handling code
- Cleaner, more maintainable page components

## Testing

### Manual Test Scenarios

1. **Expired Session**

   - Login to the application
   - Manually expire the session on the backend
   - Navigate to any protected page
   - Make an API request (e.g., load courses, view profile)
   - **Expected**: Immediate redirect to login with redirect query

2. **Multiple Simultaneous Failures**

   - Login to the application
   - Navigate to a page that makes multiple API calls
   - Expire the session
   - Refresh the page
   - **Expected**: Single redirect to login, no duplicate redirects

3. **Post-Login Recovery**

   - Trigger a 401 from `/member-area/progress`
   - Verify redirect to `/auth/login?redirect=/member-area/progress`
   - Login successfully
   - **Expected**: Redirect back to `/member-area/progress`

4. **Device Conflict**
   - Login on Device A
   - Login on Device B with same account (if backend invalidates old session)
   - Make API request on Device A
   - **Expected**: Immediate redirect to login on Device A

## Files Modified

### Core Implementation

- [app/Providers.tsx](app/Providers.tsx) - Global fetch interceptor
- [app/contexts/AuthContext.tsx](app/contexts/AuthContext.tsx) - Event handler and session cleanup
- [lib/enrollment-intent.ts](lib/enrollment-intent.ts) - Post-login redirect logic

### Page Updates (Removed Custom 401 Handling)

- [app/member-area/users-courses/page.tsx](app/member-area/users-courses/page.tsx)
- [app/member-area/users-courses/[id]/learning/page.tsx](app/member-area/users-courses/[id]/learning/page.tsx)

## Security Considerations

### Session Integrity

- Local session state is immediately cleared on 401
- No stale auth data persists in memory or storage
- HTTP-only cookies managed by clearing client-accessible cookie

### Redirect Safety

- Only protected area paths are preserved in redirect
- Public routes don't get redirect parameters
- Redirect URLs are properly encoded

### No Data Leakage

- Users cannot access protected content with invalid session
- Immediate redirect prevents viewing cached data
- All in-flight requests are effectively cancelled by redirect

## Future Enhancements

1. **Token Refresh Logic**

   - Add automatic token refresh before 401
   - Reduce user disruption from expiring sessions

2. **Session Expiry Warning**

   - Show countdown notification before session expires
   - Give users chance to extend session

3. **Offline Handling**

   - Distinguish between 401 (unauthorized) and network errors
   - Different UX for offline vs session expired

4. **Analytics Integration**
   - Track 401 events for monitoring
   - Identify patterns in session expiration

## Maintenance

### Adding New Protected Areas

When adding new protected sections (e.g., `/partner-area`):

1. Add to the redirect path check in [Providers.tsx](app/Providers.tsx):

   ```typescript
   const shouldAddRedirect =
     currentPath.startsWith("/member-area") ||
     currentPath.startsWith("/su-area") ||
     currentPath.startsWith("/admin-area") ||
     currentPath.startsWith("/tutor-area") ||
     currentPath.startsWith("/partner-area"); // Add new area
   ```

2. No other changes needed - global handler applies automatically

### Debugging

Enable logging to trace 401 handling:

```typescript
// In Providers.tsx
if (res && res.status === 401 && !isRedirecting) {
  console.log("[401 Handler] Unauthorized response detected", {
    url: args[0],
    currentPath: window.location.pathname,
  });
  // ... rest of handler
}
```

## Summary

The global 401 error handling system provides:

- ✅ Consistent authentication flow across all protected areas
- ✅ Clean, immediate user experience on session expiry
- ✅ Automatic recovery with redirect query parameters
- ✅ Single source of truth for session management
- ✅ Reduced boilerplate in page components
- ✅ Prevention of inconsistent UI states

All protected areas now benefit from centralized, predictable 401 handling without requiring custom implementation in individual pages.
