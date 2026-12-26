import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./Providers";
import { GtmHead, GtmNoScript } from "./analytics/Analytics";
import InteractionTracker from "./analytics/InteractionTracker";
import CookieConsent from "./components/CookieConsent";
import {
  DEFAULT_OG_IMAGE,
  OG_DEFAULTS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "../lib/seo";
import SiteBanner from "./components/SiteBanner";
import SkipLink from "./components/SkipLink";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Only used for inline code in lesson text: load it when needed.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Grow with AlcanceNG: practical AI, programming, security and DevOps courses",
    template: "%s | Grow with AlcanceNG",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: OG_DEFAULTS,
  twitter: {
    card: "summary_large_image",
    site: "@alcanceNG",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: { index: true, follow: true },
  // Google Search Console: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the
  // code from its "HTML tag" method (not needed if verified through DNS).
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export const viewport = {
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  /**
   * `RootLayout` — application root layout setting fonts and base HTML structure.
   * Keep lightweight; avoid placing data fetching here for client-rendered parts.
   *
   * @param props - children React nodes to render inside the layout.
   * @returns {JSX.Element} The root HTML layout.
   */
  return (
    <html lang="en">
      <head>
        <GtmHead />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#D84315" />
        <link
          rel="apple-touch-icon"
          href="/images/icons/alcance-in-192x192.png"
        />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <SkipLink />
        <GtmNoScript />
        <Providers>
          <SiteBanner />
          {/* Skip link target. Pages render their own header, so this sits
              above it; SkipLink moves on to the page's <main> when there is one. */}
          <div id="main-content" tabIndex={-1}>
            {children}
          </div>
          <InteractionTracker />
          <CookieConsent />
        </Providers>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
