# Authentication & Credentials Storage Documentation

## Overview

This document explains how user credentials and authentication tokens are stored and managed throughout the Grow Web application.

## Authentication Architecture

The application uses a dual-storage approach for authentication tokens to ensure security and functionality:

### 1. Client-Side Storage (localStorage)

- **Purpose**: UI state management and client-side authentication checks
- **Location**: Browser's localStorage under key `"grow_auth"`
- **Format**:

```json
{
  "token": "jwt_access_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name"
    // ... other user data
  }
}
```

- **Security**: Accessible to client-side JavaScript (not secure for sensitive operations)
- **Usage**: Used by `AuthContext` for UI state management and conditional rendering

### 2. Server-Side Storage (HTTP-Only Cookies)

- **Purpose**: Secure server-side API authentication
- **Location**: HTTP-only cookies set by server
- **Cookie Name**: `accessToken`
- **Attributes**:
  - `httpOnly: true` - Prevents JavaScript access
  - `secure: true` (in production) - HTTPS only
  - `sameSite: "lax"` - CSRF protection
  - `maxAge: 604800` - 7 days expiration
- **Security**: Only accessible by server-side code

## Authentication Flow

### Login Process

1. User submits credentials via `LoginModal`
2. Request sent to `/api/auth/login`
3. Server proxies request to external API (`https://grow-api.alcance.ng/api/v1/auth/login`)
4. On success:
   - Server sets `accessToken` HTTP-only cookie
   - Client stores token and user data in localStorage
   - User redirected to `/member-area`

### Registration Process

1. User submits registration form via `SignupModal`
2. Request sent to `/api/auth/register`
3. Server proxies request to external API
4. On success (if auto-login enabled):
   - Server sets `accessToken` HTTP-only cookie
   - Client stores token and user data in localStorage

### Logout Process

1. User clicks logout or session expires
2. Request sent to `/api/auth/logout`
3. Server proxies request to external API
4. Server clears `accessToken` cookie
5. Client clears localStorage data
6. User redirected to home page

## API Endpoints

### Authentication Endpoints

#### POST `/api/auth/login`

- **Purpose**: Authenticate user credentials
- **Body**: `{ email: string, password: string }`
- **Response**: User data with access token
- **Side Effects**: Sets `accessToken` cookie on success

#### POST `/api/auth/register`

- **Purpose**: Create new user account
- **Body**: `{ name: string, email: string, password: string }`
- **Response**: User data with access token (if auto-login enabled)
- **Side Effects**: Sets `accessToken` cookie on success

#### POST `/api/auth/logout`

- **Purpose**: End user session
- **Authentication**: Reads token from `accessToken` cookie
- **Side Effects**: Clears `accessToken` cookie

#### POST `/api/auth/reset-password`

- **Purpose**: Initiate password reset
- **Body**: `{ email: string }`
- **Authentication**: None required

### User Management Endpoints

#### GET `/api/users/me`

- **Purpose**: Get current authenticated user's profile
- **Authentication**: Reads token from `accessToken` cookie
- **Response**: Complete user profile data

#### PATCH `/api/users/me`

- **Purpose**: Update current user's profile
- **Authentication**: Reads token from `accessToken` cookie
- **Body**: `{ name?: string, metadata?: object }`
- **Response**: Updated user profile data

#### DELETE `/api/users/me`

- **Purpose**: Delete current user's account
- **Authentication**: Reads token from `accessToken` cookie
- **Response**: Success confirmation

#### GET `/api/users/[id]`

- **Purpose**: Get public user profile by ID
- **Authentication**: Optional (public read access)
- **Response**: Public user profile data

## Environment Variables

The following environment variables are required for authentication:

```env
API_BASE_URL=https://grow-api.alcance.ng
API_KEY=your_api_key_here
```

## Security Considerations

### Token Security

- **HTTP-Only Cookies**: Prevent XSS attacks from accessing tokens
- **Secure Flag**: Ensures HTTPS-only transmission in production
- **SameSite Protection**: Mitigates CSRF attacks
- **Expiration**: Tokens automatically expire after 7 days

### Data Protection

- **No Plain Text Passwords**: Passwords are never stored client-side
- **Encrypted Transmission**: All API calls use HTTPS
- **Server-Side Validation**: All authentication happens server-side

### Best Practices

- Always validate tokens server-side before processing requests
- Use HTTPS in production environments
- Regularly rotate API keys
- Implement proper error handling for authentication failures

## Client-Side Usage

### AuthContext

The `AuthContext` provides authentication state throughout the application:

```typescript
import { useAuth } from "../contexts/AuthContext";

function MyComponent() {
  const { token, user, login, logout, isLoggedIn } = useAuth();

  // Use authentication state
  if (!isLoggedIn) {
    return <LoginRequired />;
  }

  return <ProtectedContent user={user} />;
}
```

### API Calls

When making authenticated API calls from client-side:

```typescript
// For client-side API calls (not recommended for sensitive data)
const response = await fetch("/api/users/me");
const userData = await response.json();

// The server-side route will automatically include the token from cookies
```

## Server-Side API Route Pattern

All authenticated API routes follow this pattern:

```typescript
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL;
const API_KEY = process.env.API_KEY;

export async function GET() {
  // Validate API key
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration" },
      { status: 500 }
    );
  }

  // Get token from cookie
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Proxy request to external API
  const response = await fetch(`${API_BASE}/api/v1/endpoint`, {
    headers: {
      "X-API-Key": API_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  // Return response
  return new NextResponse(await response.text(), {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") },
  });
}
```

## Troubleshooting

### Common Issues

1. **"Unauthorized" errors**: Check if `accessToken` cookie is set and valid
2. **localStorage cleared but still logged in**: Cookie might still be valid
3. **API calls failing**: Verify `API_KEY` and `API_BASE_URL` environment variables
4. **Token expiration**: Implement automatic token refresh or re-login

### Debugging

- Check browser DevTools → Application → Storage → Local Storage for client-side data
- Check browser DevTools → Application → Storage → Cookies for server-side cookies
- Use browser Network tab to inspect API request headers

## Future Improvements

- Implement refresh token rotation
- Add multi-factor authentication support
- Implement session management dashboard
- Add audit logging for authentication events</content>
  <parameter name="filePath">/home/hezekiahs-swe/projects/alcance/grow/grow-web/AUTHENTICATION.md
