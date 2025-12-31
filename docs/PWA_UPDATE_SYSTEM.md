# PWA Update System Documentation

## Overview

Your PWA now includes a production-grade update system that automatically detects new deployments and safely notifies users without disrupting their workflow.

---

## ✅ Implementation Summary

### What Was Built

1. **Version Tracking** - [lib/pwa-version.ts](lib/pwa-version.ts)

   - Tracks app version changes
   - Persists last-seen version
   - Detects version upgrades

2. **Update Detection Hook** - [lib/pwa-update-hook.ts](lib/pwa-update-hook.ts)

   - Listens for Service Worker `controllerchange` event
   - Detects when new SW takes control
   - Never forces automatic reloads
   - Manages update state persistence

3. **Update Notification UI** - [app/components/PWAUpdateNotification.tsx](app/components/PWAUpdateNotification.tsx)

   - Non-blocking toast notification
   - Branded with BF360C theme
   - Two actions: "Refresh Now" and "Later"
   - Fully accessible and dismissible

4. **Integration** - [app/member-area/layout.tsx](app/member-area/layout.tsx)
   - Mounted in authenticated member area
   - Works alongside PWA install gate
   - Only shows to logged-in users

---

## 🎯 Update Strategy

### Soft Update Approach

```
Deployment → Service Worker Updates → User Notified → User Consents → Page Reloads
```

**Key Principles:**

- ✅ Updates install automatically in background
- ✅ User is notified when ready
- ✅ User decides when to apply
- ❌ Never forces immediate reload
- ❌ Never disrupts user actions

---

## 🔄 How It Works

### 1. Deployment Flow

```
Developer deploys new version
     ↓
Service Worker detects update
     ↓
New SW installs in background
     ↓
New SW activates
     ↓
controllerchange event fires
     ↓
Hook detects change
     ↓
Notification appears
     ↓
User clicks "Refresh Now"
     ↓
Page reloads with new version
```

### 2. State Management

**localStorage:**

- `pwa_app_version` - Last seen app version
- `pwa_update_available` - Update is ready to apply

**sessionStorage:**

- `pwa_update_dismissed` - User dismissed this session

### 3. Update Detection

The system listens for two signals:

1. **`controllerchange` event** (primary)

   - Fires when new Service Worker takes control
   - Most reliable indicator of update

2. **Version comparison** (secondary)
   - Compares current vs. last-seen version
   - Additional validation signal

---

## 📦 File Structure

```
grow-web/
├── lib/
│   ├── pwa-version.ts           # Version tracking
│   └── pwa-update-hook.ts       # Update detection hook
├── app/
│   ├── components/
│   │   └── PWAUpdateNotification.tsx  # Update UI
│   └── member-area/
│       └── layout.tsx           # Integration point
└── docs/
    └── PWA_UPDATE_SYSTEM.md     # This file
```

---

## 🧪 Testing

### Local Testing (Development)

PWA updates only work in production mode:

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

### Simulating an Update

1. **Make a code change** (e.g., update a component)
2. **Rebuild:** `pnpm build`
3. **Restart server:** `pnpm start`
4. **Refresh browser** (in already-open tab)
5. **Wait 10-20 seconds** for SW to update
6. **See notification appear**

### What to Check

- [ ] No errors in console
- [ ] No SSR crashes
- [ ] Notification appears after SW update
- [ ] "Refresh Now" reloads page
- [ ] "Later" dismisses notification
- [ ] Dismissed notification doesn't re-appear this session
- [ ] Notification re-appears on next session if not applied

---

## 🎨 UI Behavior

### Notification Appearance

**Trigger:** New Service Worker activates and takes control

**Display:**

- Bottom-right toast (desktop)
- Bottom toast (mobile)
- Non-blocking overlay
- Branded with BF360C colors

**Actions:**

1. **"Refresh Now"** - Reloads page immediately
2. **"Later"** - Dismisses for this session
3. **X button** - Same as "Later"

### Notification Rules

**Shows when:**

- ✅ User is authenticated
- ✅ New Service Worker activated
- ✅ Not dismissed this session

**Never shows:**

- ❌ On first app load
- ❌ After dismissal (same session)
- ❌ Before authentication
- ❌ In development mode

---

## 🔒 Safety Features

### No Forced Reloads

- Page **never** reloads automatically
- User must explicitly click "Refresh Now"
- Safe for in-progress work

### State Preservation

- Works with auth flows
- Doesn't interrupt form submissions
- Respects user context

### Cross-Session Persistence

- Update notification persists across tabs
- Shows on next app open if dismissed
- Only clears after successful refresh

---

## 🌍 Platform Support

| Platform         | Update Detection | Notification | Refresh |
| ---------------- | ---------------- | ------------ | ------- |
| Chrome (Desktop) | ✅               | ✅           | ✅      |
| Chrome (Android) | ✅               | ✅           | ✅      |
| Edge (Desktop)   | ✅               | ✅           | ✅      |
| Edge (Android)   | ✅               | ✅           | ✅      |
| Safari (iOS)     | 🟡 Delayed       | ✅           | ✅      |
| Firefox          | ✅               | ✅           | ✅      |

**Note:** iOS Safari may delay Service Worker updates. The notification will still appear when the update eventually applies.

---

## 📊 User Experience

### First Deployment (No Update)

```
User installs PWA
     ↓
User uses app normally
     ↓
No update notification
```

### After Deployment (Update Available)

```
User opens app
     ↓
Service Worker detects update
     ↓
Update installs in background (10-30 seconds)
     ↓
Notification appears: "Update Available"
     ↓
User clicks "Refresh Now"
     ↓
App reloads with latest version
```

### User Dismisses Update

```
User sees notification
     ↓
User clicks "Later"
     ↓
Notification hidden
     ↓
User continues using app
     ↓
On next app open: notification re-appears
```

---

## ⚙️ Configuration

### Environment Variables (Optional)

Add to `.env.production`:

```bash
NEXT_PUBLIC_APP_VERSION=1.0.0
```

**Benefits:**

- Track versions explicitly
- Additional update signal
- Version logging

**Not Required:**

- System works without it
- Falls back to package.json version

### Service Worker Config

Already configured in [next.config.ts](next.config.ts):

```typescript
{
  register: true,      // Auto-register SW
  skipWaiting: true,   // Activate new SW immediately
  disable: !isProd,    // Production-only
}
```

**DO NOT CHANGE:**

- These settings are optimal for soft updates
- Changing them can break the update flow

---

## 🐛 Troubleshooting

### Issue: No Notification Appears

**Check:**

1. ✅ Running in production mode?
2. ✅ Service Worker registered? (DevTools → Application → Service Workers)
3. ✅ Actually deployed a change?
4. ✅ Waited 10-30 seconds after refresh?
5. ✅ Not already dismissed this session?

**Debug:**

```javascript
// In browser console
localStorage.getItem("pwa_update_available"); // Should be "true"
sessionStorage.getItem("pwa_update_dismissed"); // Should be null or "false"
```

### Issue: Notification Re-appears Immediately

**Cause:** Update is still pending

**Solution:** Click "Refresh Now" to apply the update

### Issue: Works on Desktop, Not on Mobile

**Cause:** iOS Safari delays SW updates

**Solution:** Wait longer (up to 1 minute) or reopen app

### Issue: Console Errors

**Check:**

1. Service Worker registration errors
2. TypeScript errors (run `pnpm tsc --noEmit`)
3. Browser console for runtime errors

---

## 🔄 Update Lifecycle

### Detailed Flow

1. **Build Phase**

   ```bash
   pnpm build
   # Generates new service worker with updated cache
   ```

2. **Deployment Phase**

   ```
   Deploy to production
   # New service worker file uploaded
   ```

3. **Client Detection Phase** (10-30 seconds)

   ```
   Client checks for updates
   New SW found
   New SW installs in background
   ```

4. **Activation Phase**

   ```
   New SW activates
   controllerchange event fires
   Hook detects change
   Update marked as available
   ```

5. **Notification Phase**

   ```
   User sees notification
   User decides when to refresh
   ```

6. **Refresh Phase**
   ```
   User clicks "Refresh Now"
   Page reloads
   New version loaded
   Version marked as seen
   Update state cleared
   ```

---

## 📝 Best Practices

### ✅ DO

- Deploy during low-traffic periods
- Test updates in staging first
- Monitor error rates after deployment
- Keep updates small and incremental
- Document breaking changes

### ❌ DON'T

- Force reloads on `controllerchange`
- Unregister Service Workers manually
- Clear caches without user consent
- Show notification on every navigation
- Block UI during updates

---

## 🚀 Deployment Checklist

Before deploying a new version:

- [ ] Test locally with production build
- [ ] Verify Service Worker updates correctly
- [ ] Check notification appears
- [ ] Verify refresh works
- [ ] No console errors
- [ ] Test on real devices (desktop, mobile)
- [ ] Check auth flows aren't disrupted
- [ ] Verify version tracking works
- [ ] Test dismissal behavior

---

## 📈 Monitoring

### Key Metrics to Track

1. **Update Detection Rate**

   - How many users see the notification?
   - Time between deployment and notification

2. **Update Application Rate**

   - How many users click "Refresh Now"?
   - How many dismiss?

3. **Error Rate**
   - Service Worker registration errors
   - Update detection failures

### Logging Points

Already logged (check browser console):

```
[PWA Update] New service worker installing
[PWA Update] New service worker installed
[PWA Update] New service worker activated
[PWA Update] App version changed
```

---

## 🔧 Advanced Customization

### Change Notification Delay

**File:** [lib/pwa-update-hook.ts](lib/pwa-update-hook.ts)

The notification appears immediately when SW activates. To add a delay:

```typescript
setTimeout(() => {
  setUpdateAvailable(true);
}, 5000); // 5 second delay
```

### Auto-Refresh When App Backgrounded

Add this to the hook:

```typescript
document.addEventListener("visibilitychange", () => {
  if (document.hidden && updateAvailable) {
    applyUpdate();
  }
});
```

**⚠️ Warning:** Only use if no unsaved state exists

### Custom Update Message

**File:** [app/components/PWAUpdateNotification.tsx](app/components/PWAUpdateNotification.tsx)

Change the notification text:

```tsx
<h3>New Features Available!</h3>
<p>We've added exciting new features. Refresh to see what's new.</p>
```

---

## 🎓 Understanding Service Worker Updates

### How Service Workers Update

1. Browser periodically checks for new SW file (every 24h or on page load)
2. If changed, new SW is downloaded
3. New SW installs alongside old SW
4. New SW waits until all tabs close (unless `skipWaiting: true`)
5. New SW activates and takes control
6. `controllerchange` event fires

### Why Soft Updates?

**Hard Update (Bad):**

```
New SW → Immediate reload → User loses context
```

**Soft Update (Good):**

```
New SW → Notification → User decides → Controlled reload
```

### Update Detection Signals

1. **`controllerchange`** - Primary signal (most reliable)
2. **`updatefound`** - Early warning (SW downloading)
3. **Version comparison** - Secondary validation

---

## 🌟 Success Criteria

Your update system is working correctly when:

✅ **Silent Updates**

- Updates install automatically in background
- No user disruption during install

✅ **Clear Communication**

- User sees notification when ready
- Message is clear and actionable

✅ **User Control**

- User decides when to apply
- Can dismiss and apply later

✅ **Safe Refresh**

- No data loss on refresh
- Auth state preserved
- Works mid-session

✅ **Cross-Platform**

- Works on desktop and mobile
- Handles iOS delays gracefully

---

## 📚 Additional Resources

### Internal Documentation

- **PWA Implementation:** [docs/PWA_IMPLEMENTATION.md](docs/PWA_IMPLEMENTATION.md)
- **Quick Start:** [docs/PWA_QUICK_START.md](docs/PWA_QUICK_START.md)

### External Resources

- **Service Worker Lifecycle:** https://web.dev/service-worker-lifecycle/
- **PWA Update Patterns:** https://web.dev/service-worker-lifecycle/#updates
- **next-pwa Docs:** https://github.com/shadowwalker/next-pwa

---

## 🎉 Summary

Your PWA now has a complete update system:

- ✅ Automatic background updates
- ✅ User-friendly notifications
- ✅ Safe, consent-based refreshes
- ✅ Cross-platform compatibility
- ✅ Production-ready implementation

**Result:** Users always get the latest version without disruption!

---

**Last Updated:** December 31, 2025  
**Version:** 1.0.0  
**Status:** Production-Ready ✅
