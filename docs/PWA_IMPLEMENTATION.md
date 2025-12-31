# PWA Implementation Guide

## Overview

This application has been successfully converted into a production-ready Progressive Web App (PWA) with the following characteristics:

- ✅ Works in all Next.js rendering modes (SSR, CSR, SSG, ISR)
- ✅ Compatible with App Router
- ✅ Auth-aware install prompts
- ✅ Detects if app is already installed
- ✅ Never prompts on login/signup pages
- ✅ Respects user dismissal
- ✅ iOS fallback with manual instructions
- ✅ Production-only activation

---

## Architecture

### File Structure

```
grow-web/
├── lib/
│   ├── pwa-detection.ts         # PWA install state detection utilities
│   ├── pwa-persistence.ts       # localStorage management for user decisions
│   └── pwa-install-hook.ts      # React hook for install prompt management
├── app/
│   ├── components/
│   │   ├── PWAInstallGate.tsx   # Main auth-aware install gate
│   │   └── IOSInstallPrompt.tsx # iOS-specific install instructions
│   ├── member-area/
│   │   └── layout.tsx           # Member layout with PWA gate mounted
│   └── layout.tsx               # Root layout with manifest links
├── public/
│   ├── manifest.json            # Web app manifest
│   └── icons/                   # App icons (192x192, 512x512)
├── next.config.ts               # PWA configuration with next-pwa
└── .gitignore                   # Excludes generated service worker files
```

---

## Core Components

### 1. Environment Configuration

**File:** `next.config.ts`

The PWA is configured to run **only in production**:

```typescript
const isProd = process.env.NODE_ENV === "production";

const configWithPWA = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: !isProd, // Disabled in development
})(nextConfig);
```

**Environment Variables:**

- **Development:** `NODE_ENV=development` (PWA disabled)
- **Production:** `NODE_ENV=production` (PWA enabled)

---

### 2. Web App Manifest

**File:** `public/manifest.json`

Defines app metadata for installation:

```json
{
  "name": "Grow with Alcance - Online Courses",
  "short_name": "Grow",
  "start_url": "/member-area",
  "display": "standalone",
  "theme_color": "#2563eb",
  "background_color": "#ffffff"
}
```

**Key Features:**

- Starts at `/member-area` (requires auth)
- Standalone display mode (no browser UI)
- Includes shortcuts to key pages

---

### 3. PWA Detection Utilities

**File:** `lib/pwa-detection.ts`

SSR-safe utilities for detecting PWA state:

| Function                    | Description                                 |
| --------------------------- | ------------------------------------------- |
| `isPWAInstalled()`          | Checks if app is running in standalone mode |
| `isIOS()`                   | Detects iOS devices                         |
| `supportsPWAInstall()`      | Checks if browser supports install prompts  |
| `isProductionEnvironment()` | Validates production environment            |

**Safety:** All functions return `false` on server-side to prevent SSR crashes.

---

### 4. Persistence Layer

**File:** `lib/pwa-persistence.ts`

Manages localStorage for user decisions:

| Function                    | Purpose                               |
| --------------------------- | ------------------------------------- |
| `hasUserDismissedInstall()` | Check if user dismissed prompt        |
| `markInstallDismissed()`    | Save dismissal state                  |
| `isPWAMarkedInstalled()`    | Check if app marked as installed      |
| `markPWAInstalled()`        | Save installed state                  |
| `shouldShowInstallPrompt()` | Combined check for prompt eligibility |

**Storage Keys:**

- `pwa_install_dismissed` - User dismissed the prompt
- `pwa_installed` - App is installed

---

### 5. Install Prompt Hook

**File:** `lib/pwa-install-hook.ts`

React hook for managing install prompts:

```typescript
const { isInstallSupported, triggerInstall, appInstalled } = usePWAInstall();
```

**Features:**

- Captures `beforeinstallprompt` event
- Prevents default browser behavior
- Triggers install on user interaction
- Listens for `appinstalled` event
- Automatically updates persistence

---

### 6. PWA Install Gate Component

**File:** `app/components/PWAInstallGate.tsx`

**The core auth-aware install gate with strict rules:**

#### When It Shows:

✅ User is authenticated (`user` and `token` present)  
✅ Not on excluded routes (login, signup, etc.)  
✅ App is not already installed  
✅ User hasn't dismissed before  
✅ Running in production  
✅ Browser supports PWA install

#### When It NEVER Shows:

❌ Development environment  
❌ User not logged in  
❌ On `/auth/*` routes  
❌ Already installed  
❌ Previously dismissed

#### Excluded Routes:

```typescript
const EXCLUDED_ROUTES = [
  "/auth/login",
  "/auth/signup",
  "/auth/forgot-password",
  "/auth/verify-email",
  "/login",
  "/signup",
  "/forgot-password",
];
```

---

### 7. iOS Fallback Component

**File:** `app/components/IOSInstallPrompt.tsx`

**Why iOS Needs Special Handling:**

- iOS Safari doesn't support `beforeinstallprompt`
- No programmatic install trigger available
- Manual instructions required

**What It Shows:**

1. Tap Safari Share button
2. Scroll down and tap "Add to Home Screen"
3. Tap "Add" to finish

---

## Integration Points

### Member Area Layout

**File:** `app/member-area/layout.tsx`

The PWA Install Gate is mounted here because:

- ✅ This is a protected route (auth required)
- ✅ Users are already logged in
- ✅ It's post-authentication
- ✅ Covers all member pages

```tsx
<ProtectedRoute>
  <div className="min-h-screen bg-gray-50 lg:flex">
    {/* Sidebar and content */}

    <PWAInstallGate />
  </div>
</ProtectedRoute>
```

---

## User Flow

### Standard Installation (Chrome/Edge/Android)

1. User logs into application
2. User navigates to member area
3. After 2-second delay, install prompt appears (bottom-right toast)
4. User clicks "Install" button
5. Browser shows native install dialog
6. User accepts → App installs
7. `appinstalled` event fires
8. State persisted to localStorage
9. Prompt never shows again

### iOS Installation

1. User logs into application
2. User navigates to member area
3. iOS detected → Shows modal with instructions
4. User follows manual steps
5. User clicks "Got it!" or "Maybe later"
6. Dismissal state persisted
7. Modal never shows again if dismissed

### Dismissal Flow

1. User sees install prompt
2. User clicks "Not now" or close button
3. `pwa_install_dismissed` set to `true`
4. Prompt never shows again
5. State persists across sessions

---

## Testing Guide

### Development Testing

PWA features are **disabled in development** by design. To test:

1. **Build for production:**

   ```bash
   pnpm build
   ```

2. **Start production server:**

   ```bash
   pnpm start
   ```

3. **Access via localhost:**
   ```
   http://localhost:3002
   ```

### Testing Checklist

#### ✅ Environment Tests

- [ ] No prompts appear in `npm run dev`
- [ ] Prompts appear in `npm run build && npm start`
- [ ] Service worker registers in production
- [ ] Service worker does NOT register in development

#### ✅ Auth Flow Tests

- [ ] No prompt before login
- [ ] No prompt on `/auth/login` page
- [ ] No prompt on `/auth/signup` page
- [ ] Prompt appears after login in member area
- [ ] Prompt appears only once per session

#### ✅ Install State Tests

- [ ] Prompt disappears after install
- [ ] No prompt if already installed
- [ ] `pwa_installed` set in localStorage after install
- [ ] Prompt never reappears after install

#### ✅ Dismissal Tests

- [ ] Clicking "Not now" hides prompt
- [ ] `pwa_install_dismissed` set in localStorage
- [ ] Prompt doesn't reappear after dismissal
- [ ] Dismissal persists across sessions

#### ✅ iOS Tests (Safari)

- [ ] iOS-specific modal appears on iPhone/iPad
- [ ] Shows Share icon instructions
- [ ] "Got it!" dismisses and persists
- [ ] "Maybe later" dismisses and persists

#### ✅ Cross-Browser Tests

- [ ] Chrome on Android
- [ ] Edge on Android
- [ ] Chrome on Desktop
- [ ] Edge on Desktop
- [ ] Safari on iOS

---

## Browser Support

| Browser          | Install Prompt | Standalone Mode | Notes                     |
| ---------------- | -------------- | --------------- | ------------------------- |
| Chrome (Android) | ✅             | ✅              | Full support              |
| Chrome (Desktop) | ✅             | ✅              | Full support              |
| Edge (Android)   | ✅             | ✅              | Full support              |
| Edge (Desktop)   | ✅             | ✅              | Full support              |
| Safari (iOS)     | ❌             | ✅              | Manual instructions only  |
| Firefox          | ❌             | ✅              | No install prompt support |

---

## Deployment

### Vercel Deployment

1. **Environment variables are automatic:**

   - Vercel sets `NODE_ENV=production` automatically
   - No manual configuration needed

2. **Deploy:**

   ```bash
   git push origin main
   ```

3. **Verify:**
   - Visit production URL
   - Log in
   - Check for install prompt
   - Verify service worker registration

### Manual Deployment

1. **Set environment variable:**

   ```bash
   export NODE_ENV=production
   ```

2. **Build:**

   ```bash
   pnpm build
   ```

3. **Start:**
   ```bash
   pnpm start
   ```

---

## Troubleshooting

### Issue: No install prompt appears

**Check:**

1. ✅ Running in production mode (`NODE_ENV=production`)
2. ✅ User is logged in
3. ✅ Not on excluded route (`/auth/*`)
4. ✅ Browser supports PWA (Chrome, Edge)
5. ✅ Not already installed
6. ✅ Haven't dismissed before

**Debug:**

```javascript
// Open browser console
localStorage.getItem("pwa_install_dismissed"); // Should be null
localStorage.getItem("pwa_installed"); // Should be null
```

### Issue: Prompt shows in development

**Solution:** PWA is disabled in development by design. This is correct behavior.

### Issue: Prompt shows before login

**Check:** Ensure `PWAInstallGate` is mounted inside `member-area/layout.tsx`, NOT in root layout.

### Issue: iOS shows nothing

**Solution:** iOS users see a modal with manual instructions. Check that `IOSInstallPrompt` component renders.

### Issue: Service worker not registering

**Check:**

1. ✅ HTTPS or localhost
2. ✅ Production build
3. ✅ `/public/sw.js` exists after build
4. ✅ Browser console for errors

---

## Customization

### Adjust Install Delay

Change the delay before showing the prompt:

**File:** `app/components/PWAInstallGate.tsx`

```typescript
const timer = setTimeout(() => {
  // Show prompt
}, 2000); // Change this value (milliseconds)
```

### Add More Excluded Routes

**File:** `app/components/PWAInstallGate.tsx`

```typescript
const EXCLUDED_ROUTES = [
  "/auth/login",
  "/auth/signup",
  // Add more routes here
  "/welcome",
  "/onboarding",
];
```

### Customize Install UI

Modify the toast appearance in `PWAInstallGate.tsx`:

```tsx
<div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md">
  {/* Customize styles here */}
</div>
```

### Change App Icons

Replace these files in `/public/icons/`:

- `icon-192x192.png` (192x192px)
- `icon-512x512.png` (512x512px)

**Requirements:**

- PNG format
- Square dimensions
- Transparent or solid background

---

## Best Practices

### ✅ DO

- Mount `PWAInstallGate` in authenticated layouts
- Test in production mode
- Respect user dismissals
- Provide iOS fallback
- Keep install UI non-intrusive
- Delay prompt slightly after page load

### ❌ DON'T

- Mount PWA gate in root layout
- Show prompt before authentication
- Prompt on login/signup pages
- Ignore dismissal state
- Use aggressive prompting
- Test only in development

---

## Maintenance

### Updating next-pwa

```bash
pnpm update next-pwa
```

### Clearing User State (Testing)

```javascript
// In browser console
localStorage.removeItem("pwa_install_dismissed");
localStorage.removeItem("pwa_installed");
```

### Monitoring Service Worker

```javascript
// Check registration
navigator.serviceWorker.getRegistrations().then((regs) => console.log(regs));

// Unregister (testing only)
navigator.serviceWorker
  .getRegistrations()
  .then((regs) => regs.forEach((reg) => reg.unregister()));
```

---

## Success Metrics

Your PWA implementation is successful when:

✅ **Auth-Aware:** Prompts only after login  
✅ **Non-Intrusive:** Appears once, respects dismissal  
✅ **Cross-Platform:** Works on Chrome, Edge, Android, iOS  
✅ **Production-Only:** No dev environment interference  
✅ **Persistent:** Install state survives sessions  
✅ **Accessible:** Clear instructions for all platforms

---

## Additional Resources

- **next-pwa Documentation:** https://github.com/shadowwalker/next-pwa
- **Web App Manifest Spec:** https://www.w3.org/TR/appmanifest/
- **Service Worker API:** https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
- **BeforeInstallPromptEvent:** https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent

---

## Support

For issues or questions:

1. Check troubleshooting section above
2. Review browser console for errors
3. Verify production environment
4. Test in supported browsers
5. Check localStorage state

---

**Last Updated:** December 31, 2025  
**PWA Version:** 1.0.0  
**next-pwa Version:** 5.6.0
