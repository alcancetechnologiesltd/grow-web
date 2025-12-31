import type { NextConfig } from "next";
import withPWA from "next-pwa";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Empty turbopack config to acknowledge webpack usage by next-pwa
  turbopack: {},
};

// Temporary debug: confirm next.config is evaluated and PWA is enabled
// (removed after diagnosis)
console.log("[debug] next.config loaded — NODE_ENV=", process.env.NODE_ENV);

export default withPWA({
  // Try writing generated service worker to the .next folder for diagnosis
  dest: ".next",
  // Enable PWA in both development and production. Be aware service workers
  // can cache assets during `next dev`; unregister if you encounter stale files.
  disable: false,
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: "NetworkFirst",
      options: {
        cacheName: "offlineCache",
        expiration: {
          maxEntries: 200,
        },
      },
    },
  ],
})(nextConfig);
