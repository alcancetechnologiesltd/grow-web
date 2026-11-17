import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import LmsShell from "./LmsShell";

export const metadata: Metadata = {
  title: "Grow Learning",
  description: "Learn the Grow with AlcanceNG courses you own.",
  robots: { index: false, follow: false },
};

const HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || "https://grow.alcance.ng"
).replace(/\/$/, "");

/**
 * Learning site shell. On lms.alcance.ng page paths have no /lms prefix (the
 * proxy maps them), so links are built from the host the request came in on.
 *
 * Any signed-in user may open the LMS; each course opens only for learners
 * who own it (bought, free, or kept from the old membership) and for staff.
 * grow-be enforces that on every lesson request.
 */
export default async function LmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const host = ((await headers()).get("host") || "").toLowerCase();
  const onLmsHost = host.startsWith("lms.");
  const base = onLmsHost ? "" : "/lms";
  const hub = onLmsHost ? HUB_URL : "";

  if (!(await cookies()).get("accessToken")?.value) {
    const back = onLmsHost ? `https://${host}/` : "/lms";
    redirect(`${hub}/auth/login?redirect=${encodeURIComponent(back)}`);
  }

  return <LmsShell base={base}>{children}</LmsShell>;
}
