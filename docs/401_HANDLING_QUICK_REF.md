# Global 401 Handling - Quick Reference

## For Developers: API Request Best Practices

### ✅ Correct Pattern

```typescript
// In any member-area page component
const { token } = useAuth();

useEffect(() => {
  if (!token) return;

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/some-endpoint", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Global 401 handler will catch unauthorized responses
      // Just check if the response is ok
      if (!res.ok) {
        throw new Error(`Failed to fetch: ${res.statusText}`);
      }

      const data = await res.json();
      setData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, [token]);
```

### ❌ Incorrect Pattern (OLD - Don't Use)

```typescript
// ❌ DON'T DO THIS - No custom 401 handling needed
const { token, openLogin } = useAuth();

try {
  const res = await fetch('/api/some-endpoint', {
    headers: { Authorization: `Bearer ${token}` },
  });

  // ❌ Remove this custom 401 check
  if (res.status === 401) {
    openLogin();
    throw new Error("Unauthorized");
  }

  if (!res.ok) throw new Error("Failed to fetch");
  // ...
}
```

## How It Works

### 1. API Request Returns 401

```
User Action → API Request → 401 Response
```

### 2. Global Interceptor Catches It

```typescript
// Providers.tsx - Automatic
fetch interceptor detects 401
→ Dispatches 'auth:unauthorized' event
```

### 3. AuthContext Clears Session

```typescript
// AuthContext.tsx - Automatic
Event handler:
→ Clears token, user, localStorage
→ Clears accessToken cookie
→ Redirects to /auth/login?redirect=<current-page>
```

### 4. User Logs In Again

```
Login successful
→ getPostAuthRedirect() checks for redirect param
→ User returns to original page
```

## Protected Route Patterns

### Client Component with Auth Check

```typescript
"use client";

import { useAuth } from "@/app/contexts/AuthContext";

export default function MyPage() {
  const { token } = useAuth();

  if (!token) {
    return <div>Please log in</div>;
  }

  // Protected content - 401s handled globally
  return <ProtectedContent />;
}
```

### Using ProtectedRoute Wrapper

```typescript
// Already implemented in layouts
export default function MemberLayout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
```

## Common Scenarios

### Making API Calls

```typescript
// ✅ Good - Simple and clean
const response = await fetch("/api/courses", {
  headers: { Authorization: `Bearer ${token}` },
});

if (!response.ok) {
  throw new Error("Failed to fetch");
}

// Global handler will catch 401s automatically
```

### Form Submissions

```typescript
// ✅ Good - No special 401 handling needed
const handleSubmit = async (data) => {
  try {
    const res = await fetch("/api/profile/update", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("Update failed");

    const result = await res.json();
    setSuccess(true);
  } catch (err) {
    setError(err.message);
  }
};
```

### Handling Non-401 Errors

```typescript
// ✅ Good - Handle other errors locally
try {
  const res = await fetch("/api/data");

  if (!res.ok) {
    // Could be 400, 403, 404, 500, etc.
    // 401 is handled globally, other errors show locally
    throw new Error(`Error ${res.status}: ${res.statusText}`);
  }

  return await res.json();
} catch (err) {
  // Show error toast/message for non-401 errors
  showError(err.message);
}
```

## Testing Your Changes

### 1. Test 401 Redirect

```typescript
// Temporarily modify your API call to force 401
const res = await fetch("/api/test", {
  headers: { Authorization: "Bearer invalid-token" },
});
```

**Expected**: Immediate redirect to `/auth/login?redirect=<current-page>`

### 2. Test Post-Login Recovery

1. Navigate to `/member-area/progress`
2. Trigger a 401 (expire token or use invalid token)
3. Login successfully
4. **Expected**: Return to `/member-area/progress`

### 3. Test Multiple Failures

1. Open page that makes 3+ API calls
2. Trigger 401 on all
3. **Expected**: Only one redirect, no duplicate navigation

## Debugging

### Enable Console Logging

```typescript
// In your component
useEffect(() => {
  console.log("[Auth] Token:", token ? "present" : "missing");

  const fetchData = async () => {
    console.log("[API] Fetching data...");
    const res = await fetch("/api/data", {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log("[API] Response status:", res.status);
  };

  fetchData();
}, [token]);
```

### Check Global Handler

```typescript
// Add to Providers.tsx temporarily
if (res && res.status === 401 && !isRedirecting) {
  console.log("[401 Handler] Triggered", {
    url: typeof args[0] === "string" ? args[0] : args[0]?.url,
    currentPath: window.location.pathname,
  });
  // ... existing handler
}
```

## Checklist for New Pages

When creating a new protected page:

- [ ] Use `useAuth()` hook to get `token`
- [ ] Check if token exists before API calls
- [ ] Include `Authorization: Bearer ${token}` header
- [ ] Check `!res.ok` for general errors
- [ ] **Don't** add custom 401 handling
- [ ] **Don't** call `openLogin()` on 401
- [ ] Handle loading and error states locally
- [ ] Trust that 401s are handled globally

## Summary

**Remember**: You don't need to handle 401 responses in your page components. The global system automatically:

1. Detects 401 responses
2. Clears authentication state
3. Redirects to login with recovery URL
4. Restores user to original page after login

Just write simple, clean API calls and let the global handler manage session expiry! 🚀
