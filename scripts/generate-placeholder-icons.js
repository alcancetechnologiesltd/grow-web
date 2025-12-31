// Placeholder icon generator for PWA
// This creates simple placeholder PNG files
// Replace these with your actual app icons later

const fs = require("fs");
const path = require("path");

const iconsDir = path.join(__dirname, "../public/icons");

// Simple base64 encoded 1x1 black PNG with "GROW" text (placeholder)
// In production, replace these with actual professionally designed icons
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Create a simple SVG for each size
sizes.forEach((size) => {
  const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#000000"/>
  <text x="${size / 2}" y="${
    size / 2 + size / 8
  }" font-family="Arial, sans-serif" font-size="${
    size / 4
  }" font-weight="bold" fill="#ffffff" text-anchor="middle">GROW</text>
</svg>`;

  const filename = path.join(iconsDir, `icon-${size}x${size}.svg`);
  fs.writeFileSync(filename, svg);
  console.log(`Created ${filename}`);
});

console.log("\n✓ Placeholder icons generated!");
console.log(
  "\n⚠️  IMPORTANT: Replace these placeholder icons with your actual app icons."
);
console.log("You can use online tools like:");
console.log("  - https://realfavicongenerator.net/");
console.log("  - https://www.pwabuilder.com/imageGenerator");
