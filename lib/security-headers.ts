/**
 * Security headers for every response on grow.alcance.ng and lms.alcance.ng
 * (both are this app). Applied from next.config.ts `headers()`.
 *
 * The Content-Security-Policy lists every outside origin the pages use:
 *  - Google Tag Manager / Analytics 4 (app/analytics/Analytics.tsx), incl.
 *    Google Signals, which the GTM container turns on;
 *  - Google sign-in (app/components/GoogleSignInButton.tsx);
 *  - YouTube lesson player (app/lms/components/YouTubePlayer.tsx);
 *  - Cloudinary images, hero video and browser uploads (lib/upload.ts);
 *  - Cloudflare Web Analytics (beacon injected by Cloudflare in production);
 *  - grow-be (normally called through /api, listed in case a page calls it).
 *
 * Next.js renders inline scripts for hydration, so script-src needs
 * 'unsafe-inline': nonces would make every page dynamic and end the
 * 5-minute static caching of the catalogue pages. Everything else is
 * locked down. Images and lesson audio/video may come from any https host
 * (admins paste them into lessons), so img-src and media-src allow https:.
 */

const API_ORIGIN = (() => {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.API_BASE_URL ||
    "https://grow-api.alcance.ng";
  try {
    return new URL(raw).origin;
  } catch {
    return "https://grow-api.alcance.ng";
  }
})();

const GOOGLE_ANALYTICS = [
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
  // Google Signals (cross-device) hits
  "https://*.g.doubleclick.net",
  "https://www.google.com",
  "https://www.google.com.ng",
];

const directives: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    "https://www.googletagmanager.com",
    "https://accounts.google.com/gsi/client",
    "https://www.youtube.com",
    // Cloudflare Web Analytics beacon, injected by Cloudflare on the live site
    "https://static.cloudflareinsights.com",
  ],
  "style-src": [
    "'self'",
    "'unsafe-inline'",
    "https://accounts.google.com/gsi/style",
  ],
  "img-src": ["'self'", "data:", "blob:", "https:"],
  "media-src": ["'self'", "blob:", "https:"],
  "font-src": ["'self'", "data:"],
  "connect-src": Array.from(
    new Set([
      "'self'",
      API_ORIGIN,
      "https://grow-api.alcance.ng",
      "https://api.cloudinary.com",
      "https://res.cloudinary.com",
      "https://accounts.google.com/gsi/",
      "https://cloudflareinsights.com",
      ...GOOGLE_ANALYTICS,
    ]),
  ),
  "frame-src": [
    "https://www.youtube-nocookie.com",
    "https://www.youtube.com",
    "https://accounts.google.com/gsi/",
    "https://www.googletagmanager.com",
  ],
  "worker-src": ["'self'", "blob:"],
  "manifest-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": [
    "'self'",
    "https://pay.alcance.ng",
    "https://checkout.paystack.com",
    "https://accounts.google.com",
  ],
  "frame-ancestors": ["'none'"],
};

export const CONTENT_SECURITY_POLICY = Object.entries(directives)
  .map(([name, values]) => `${name} ${values.join(" ")}`)
  .join("; ");

export const SECURITY_HEADERS: { key: string; value: string }[] = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
];
