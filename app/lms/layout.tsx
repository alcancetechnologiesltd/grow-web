import type { Metadata } from "next";
import { headers } from "next/headers";
import LmsShell from "./LmsShell";

export const metadata: Metadata = {
  title: "Grow Learning",
  description: "Learn with your Grow with AlcanceNG membership.",
  robots: { index: false, follow: false },
};

/**
 * Learning site shell. On lms.alcance.ng page paths have no /lms prefix (the
 * proxy maps them), so links are built from the host the request came in on.
 */
export default async function LmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const host = ((await headers()).get("host") || "").toLowerCase();
  const base = host.startsWith("lms.") ? "" : "/lms";
  return <LmsShell base={base}>{children}</LmsShell>;
}
