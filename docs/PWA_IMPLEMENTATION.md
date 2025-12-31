# PWA Implementation Guide

This Next.js application has been configured as a Progressive Web App (PWA), allowing users to install it on their devices.

## Features Enabled

✅ **Installable** - Users can install the app on their devices  
✅ **Offline Support** - Basic offline functionality with service workers  
✅ **App Manifest** - Configured with app metadata and icons  
✅ **Network-First Caching** - Optimized caching strategy for better performance

## What Was Implemented

### 1. Dependencies

- Added `next-pwa` package for PWA support

### 2. Configuration Files

#### `next.config.ts`

- Integrated PWA plugin with service worker configuration
- PWA disabled in development mode for easier debugging
- Network-First caching strategy implemented

#### `public/manifest.json`

- App metadata (name, description, colors)
- Icon references for various sizes
- Display mode set to "standalone" for app-like experience

#### `app/layout.tsx`

- Added PWA-specific meta tags
- Configured viewport, theme color, and Apple Web App settings
- Linked manifest file

### 3. Icons

Generated placeholder icons in `/public/icons/` directory with the following sizes:

- 72x72, 96x96, 128x128, 144x144, 152x152, 192x192, 384x384, 512x512

**⚠️ IMPORTANT**: The current icons are placeholders. Replace them with your actual branded icons.

### 4. Service Worker

The service worker is automatically generated during build and includes:

- Offline page caching
- Network-first strategy for API calls
- Asset caching for faster load times

## Testing the PWA

### Development

```bash
pnpm dev
```

Note: PWA features are disabled in development mode.

### Production Build

```bash
pnpm build
pnpm start
```

### Testing PWA Installation

1. **Chrome/Edge (Desktop)**:

   - Open the app in Chrome
   - Look for the install icon in the address bar
   - Click to install

2. **Chrome (Android)**:

   - Open the app in Chrome
   - Tap the menu (⋮)
   - Select "Add to Home Screen"

3. **Safari (iOS)**:
   - Open the app in Safari
   - Tap the Share button
   - Select "Add to Home Screen"

## Next Steps

### Replace Placeholder Icons

1. Create a high-quality 512x512px icon for your app
2. Use an online tool to generate all required sizes:
   - https://realfavicongenerator.net/
   - https://www.pwabuilder.com/imageGenerator
3. Replace the files in `/public/icons/`

### Customize Manifest

Edit `/public/manifest.json` to:

- Update theme colors to match your brand
- Adjust app name and description
- Modify display preferences

### Enhance Service Worker

Modify the PWA configuration in `next.config.ts` to:

- Add custom caching strategies
- Configure offline fallback pages
- Optimize cache expiration policies

## Files Generated (Auto-generated, don't edit)

- `/public/sw.js` - Service worker
- `/public/workbox-*.js` - Workbox libraries
- These files are auto-generated during build and gitignored

## Browser Support

- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Firefox (Desktop & Mobile)
- ✅ Safari (iOS 16.4+)
- ✅ Samsung Internet

## Resources

- [Next-PWA Documentation](https://github.com/shadowwalker/next-pwa)
- [PWA Builder](https://www.pwabuilder.com/)
- [Web.dev PWA Guide](https://web.dev/progressive-web-apps/)
