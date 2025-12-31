#!/usr/bin/env node
const path = require("path");
const { generateSW } = require("workbox-build");

async function buildSW() {
  const root = process.cwd();
  const swDest = path.join(root, "public", "sw.js");

  console.log("[sw] Generating service worker to", swDest);

  try {
    const res = await generateSW({
      globDirectory: path.join(root, ".next", "static"),
      globPatterns: ["**/*.{js,css,html,png,svg,ico,webp,woff2}"],
      swDest,
      clientsClaim: true,
      skipWaiting: true,
      runtimeCaching: [
        {
          urlPattern: /^https?:\/\//,
          handler: "NetworkFirst",
          options: {
            cacheName: "runtime-cache",
            expiration: { maxEntries: 200 },
          },
        },
      ],
    });

    console.log("[sw] Service worker generation complete.");
    if (res && res.count) {
      console.log(`[sw] Precached ${res.count} files, total ${res.size} bytes`);
    }
  } catch (err) {
    console.error("[sw] Error generating service worker:", err);
    process.exitCode = 1;
  }
}

buildSW();
