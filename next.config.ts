import type { NextConfig } from "next";
import withPWA from "next-pwa";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Learning paths were retired; send old links to the course catalogue.
  async redirects() {
    return [
      { source: "/paths", destination: "/courses", permanent: true },
      { source: "/paths/:path*", destination: "/courses", permanent: true },
    ];
  },
};

// Configure PWA only in production
const configWithPWA = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: !isProd, // Disable PWA in non-production environments
  buildExcludes: [/middleware-manifest\.json$/],
  publicExcludes: ["!manifest.json"],
  // Customize service worker scope and behavior
  scope: "/",
  sw: "sw.js",
})(nextConfig);

export default configWithPWA;
