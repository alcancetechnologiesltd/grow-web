import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./Providers";
import RouteTracker from "./analytics/RouteTracker";
import Analytics from "./analytics/Analytics";
import ScrollTracker from "./analytics/ScrollTracker";
import InteractionTracker from "./analytics/InteractionTracker";
import CookieConsent from "./components/CookieConsent";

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
  title: "Grow with Alcance - Online Courses - Learn Anything, Anytime",
  description:
    "Grow with AlcanceNG helps learners across Africa and beyond build real, AI-powered skills for careers and businesses through short, hands-on, expert-led learning.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://grow.alcance.ng"
  ),
};

export const viewport = {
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
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#2563eb" />
        <link rel="apple-touch-icon" href="/images/icons/alcance-in-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <Providers>
          {children}
          <RouteTracker />
          <ScrollTracker />
          <InteractionTracker />
          <Analytics />
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
