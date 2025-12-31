import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./Providers";
import RouteTracker from "./analytics/RouteTracker";
import Analytics from "./analytics/Analytics";
import ScrollTracker from "./analytics/ScrollTracker";
import InteractionTracker from "./analytics/InteractionTracker";
import CookieConsent from "./components/CookieConsent";
import InstallPrompt from "./components/InstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Grow with Alcance - Online Courses - Learn Anything, Anytime",
  description:
    "Grow with AlcanceNG helps learners across Africa and beyond build real, AI-powered skills for careers and businesses through short, hands-on, expert-led learning.",
  manifest: "/manifest.json",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://grow.alcance.ng"
  ),
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Grow with Alcance",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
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
        <meta name="theme-color" content="#000000" />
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
          <InstallPrompt />
        </Providers>
      </body>
    </html>
  );
}
