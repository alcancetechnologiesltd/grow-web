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

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Grow with Alcance - Online Courses - Learn Anything, Anytime",
  description:
    "Learn without limits. Start, switch, or advance your career with more than 220,000 courses from world-class universities and companies. Powered by Alcance Technologies Ltd.",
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
      <head />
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
