# PWA App Icons - IMPORTANT

## ⚠️ Action Required

You need to add actual app icons for your PWA to work properly.

## Required Files

Create these files in `/public/icons/`:

```
/public/icons/icon-192x192.png  (192x192 pixels)
/public/icons/icon-512x512.png  (512x512 pixels)
```

## Icon Specifications

### Size Requirements

- **icon-192x192.png**: Exactly 192×192 pixels
- **icon-512x512.png**: Exactly 512×512 pixels

### Format

- PNG format
- Can have transparent background or solid color
- Square aspect ratio (1:1)

### Design Guidelines

- Use your app/company logo
- Keep it simple and recognizable
- Ensure it looks good at small sizes
- Test on both light and dark backgrounds
- Avoid fine details that disappear when scaled

## Quick Generation Options

### Option 1: Online Tools

- **PWA Builder Image Generator**: https://www.pwabuilder.com/imageGenerator

  - Upload one image, generates all sizes
  - Free and easy to use

- **Real Favicon Generator**: https://realfavicongenerator.net/
  - Comprehensive icon generation
  - Includes PWA icons

### Option 2: Design Software

1. Open your logo in Figma/Photoshop/Canva
2. Resize to 192×192 pixels
3. Export as PNG
4. Repeat for 512×512 pixels
5. Save to `/public/icons/`

### Option 3: Command Line (ImageMagick)

```bash
# If you have a large source image
convert source-logo.png -resize 192x192 public/icons/icon-192x192.png
convert source-logo.png -resize 512x512 public/icons/icon-512x512.png
```

### Option 4: Use Placeholder (Testing Only)

For testing purposes, you can create solid color placeholders:

```bash
# Create colored squares (macOS/Linux)
convert -size 192x192 xc:#2563eb public/icons/icon-192x192.png
convert -size 512x512 xc:#2563eb public/icons/icon-512x512.png
```

**Note:** Replace with actual branded icons before production deployment!

## Verification

After adding icons, verify:

1. **File paths are correct:**

   ```
   /public/icons/icon-192x192.png
   /public/icons/icon-512x512.png
   ```

2. **File sizes are correct:**

   - Check image dimensions in file properties
   - Or use `file` command: `file public/icons/icon-192x192.png`

3. **Icons display properly:**
   - Build for production: `pnpm build`
   - Start server: `pnpm start`
   - Open Chrome DevTools → Application → Manifest
   - Check "Icons" section - should show your images

## Testing

Test your icons across scenarios:

- [ ] Home screen (Android)
- [ ] App drawer (Android)
- [ ] Home screen (iOS)
- [ ] Browser tab (if set as favicon)
- [ ] Light and dark backgrounds
- [ ] Different screen densities

## Example Icons

If you're using the "Grow with Alcance" branding:

- Use your existing logo/brand assets
- Match your theme color (#D84315 or #2563eb)
- Include "Grow" text or symbol
- Keep it consistent with your brand

## Current Status

🔴 **Icons Missing** - Action required before production deployment

Once you add the icons:
✅ **Icons Ready** - PWA fully functional

## Need Help?

If you need help creating icons:

1. Check if you have existing brand assets
2. Ask your design team
3. Use online generators (recommended for quick start)
4. Hire a designer (for polished results)

## Important Notes

- **Don't skip this step!** PWA won't install properly without icons
- Icons are visible to users on their home screens
- First impression matters - use quality icons
- Test on real devices before launch

---

**Next Steps:**

1. Create or generate icons
2. Place in `/public/icons/`
3. Verify with DevTools
4. Test on mobile device
5. Deploy to production
