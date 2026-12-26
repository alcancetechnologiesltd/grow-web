import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import withPWA from "next-pwa";
import { SECURITY_HEADERS } from "./lib/security-headers";

const isProd = process.env.NODE_ENV === "production";

/**
 * Identifies this build. Next sends it with every request and, when an open
 * tab (or a page from the service worker) belongs to an older build, does a
 * full reload instead of requesting chunks that no longer exist.
 */
function deploymentId(): string | undefined {
  if (process.env.NEXT_DEPLOYMENT_ID) return process.env.NEXT_DEPLOYMENT_ID;
  try {
    return (
      execSync("git rev-parse --short HEAD", {
        stdio: ["ignore", "pipe", "ignore"],
      })
        .toString()
        .trim() || undefined
    );
  } catch {
    return undefined; // not a git checkout
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  deploymentId: deploymentId(),
  poweredByHeader: false,
  // HSTS, CSP, framing and the rest, on every response of both hosts
  // (lib/security-headers.ts). Set here rather than in proxy.ts because
  // the proxy skips /_next/static and images.
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // Learning paths were retired; send old links to the course catalogue.
  async redirects() {
    return [
      { source: "/paths", destination: "/courses", permanent: true },
      { source: "/paths/:path*", destination: "/courses", permanent: true },
    ];
  },
};

/**
 * Service worker caching (next-pwa 5.6 / Workbox GenerateSW). The functions
 * below are serialized into sw.js, so they must not use outside variables.
 *
 *  - /api/* is never cached: responses are per user.
 *  - Private pages (lms, dashboards, checkout, /auth) are never cached.
 *  - Page navigations and RSC payloads always go to the network first, so a
 *    page from an older build (pointing at deleted chunks) is never served
 *    while the server is reachable.
 *  - Hashed static assets, fonts and images keep next-pwa's defaults.
 */
const runtimeCaching = [
  {
    urlPattern: ({ url }: { url: URL }) =>
      self.origin === url.origin && url.pathname.startsWith("/api/"),
    handler: "NetworkOnly",
    options: { cacheName: "api-network-only" },
  },
  {
    // React Server Component payloads (client-side navigation)
    urlPattern: ({ url, request }: { url: URL; request: Request }) =>
      self.origin === url.origin &&
      (url.searchParams.has("_rsc") || request.headers.get("RSC") === "1"),
    handler: "NetworkOnly",
    options: { cacheName: "rsc-network-only" },
  },
  {
    // Signed-in and sign-in pages are never stored: the whole learning
    // site, the dashboards, checkout and /auth. Offline, the offline page.
    urlPattern: ({ url, request }: { url: URL; request: Request }) =>
      request.mode === "navigate" &&
      (url.hostname.startsWith("lms.") ||
        /^\/(?:lms|admin-area|member-area|tutor-area|su-area|dashboard|auth|courses\/checkout|checkout|certificates|unsubscribe|reminders)(?:\/|$)/.test(
          url.pathname,
        )),
    handler: "NetworkOnly",
    options: {
      plugins: [
        {
          handlerDidError: async () =>
            (await caches.match("/offline", { ignoreSearch: true })) ??
            Response.error(),
        },
      ],
    },
  },
  {
    urlPattern: ({ request }: { request: Request }) =>
      request.mode === "navigate",
    handler: "NetworkFirst",
    options: {
      cacheName: "pages",
      networkTimeoutSeconds: 4,
      expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 },
      // Offline and not cached: show the precached offline page.
      plugins: [
        {
          handlerDidError: async () =>
            (await caches.match("/offline", { ignoreSearch: true })) ??
            Response.error(),
        },
      ],
    },
  },
  {
    urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
    handler: "CacheFirst",
    options: {
      cacheName: "google-fonts-webfonts",
      expiration: { maxEntries: 4, maxAgeSeconds: 365 * 24 * 60 * 60 },
    },
  },
  {
    urlPattern: /\.(?:eot|otf|ttc|ttf|woff|woff2|font\.css)$/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "static-font-assets",
      expiration: { maxEntries: 4, maxAgeSeconds: 7 * 24 * 60 * 60 },
    },
  },
  {
    urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp|avif)$/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "static-image-assets",
      expiration: { maxEntries: 64, maxAgeSeconds: 24 * 60 * 60 },
    },
  },
  {
    urlPattern: /\/_next\/image\?url=.+$/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "next-image",
      expiration: { maxEntries: 64, maxAgeSeconds: 24 * 60 * 60 },
    },
  },
  {
    // Build-hashed, so a cached copy is always the right one
    urlPattern: /\/_next\/static\/.+\.(?:js|css)$/i,
    handler: "CacheFirst",
    options: {
      cacheName: "next-static",
      expiration: { maxEntries: 128, maxAgeSeconds: 30 * 24 * 60 * 60 },
    },
  },
  {
    urlPattern: /\.(?:js|css)$/i,
    handler: "StaleWhileRevalidate",
    options: {
      cacheName: "static-js-css-assets",
      expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 },
    },
  },
  {
    urlPattern: ({ url }: { url: URL }) => self.origin === url.origin,
    handler: "NetworkFirst",
    options: {
      cacheName: "others",
      networkTimeoutSeconds: 4,
      expiration: { maxEntries: 32, maxAgeSeconds: 24 * 60 * 60 },
    },
  },
];

const pwaOptions = {
  dest: "public",
  register: true,
  // A new service worker takes over open tabs at once.
  skipWaiting: true,
  clientsClaim: true,
  // Never precache the start URL (an HTML page from one build).
  cacheStartUrl: false,
  dynamicStartUrl: false,
  disable: !isProd, // Disable PWA in non-production environments
  // Precache only what any visitor needs: not the staff areas' chunks, not
  // route handlers, not source maps.
  buildExcludes: [
    /middleware-manifest\.json$/,
    /\.map$/,
    /chunks\/app\/(?:admin-area|su-area|tutor-area|api)\//,
  ],
  // public/ files kept out of the precache (globs, negated)
  publicExcludes: [
    "!noprecache/**/*",
    "!manifest.json",
    "!course-files/**/*",
    "!icons/**/*",
    "!images/icons/alcance-in.png",
    "!images/icons/alcance-out*.png",
    "!images/icons/alcance-in-maskable-*.png",
    "!*.svg",
    "!**/*.md",
  ],
  runtimeCaching,
  // Precache the offline page (see the "pages" rule). Done here rather than
  // with next-pwa's `fallbacks`, which needs babel-loader to build its worker.
  // proxy.ts serves /offline on both hosts.
  manifestTransforms: [
    async (entries: { url: string; revision: string | null }[]) => ({
      manifest: [
        ...entries,
        // New revision each build: its HTML names that build's chunks.
        { url: "/offline", revision: String(Date.now()) },
      ],
      warnings: [],
    }),
  ],
  // Customize service worker scope and behavior
  scope: "/",
  sw: "sw.js",
};

// Configure PWA only in production
const configWithPWA = withPWA(pwaOptions)(nextConfig);

export default configWithPWA;
