import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import LmsShell from "./LmsShell";
import { checkLmsAccess } from "../../lib/lms-access";

export const metadata: Metadata = {
  title: "Grow Learning",
  description: "Learn with your Grow with AlcanceNG membership.",
  robots: { index: false, follow: false },
};

const HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || "https://grow.alcance.ng"
).replace(/\/$/, "");

/**
 * Learning site shell. On lms.alcance.ng page paths have no /lms prefix (the
 * proxy maps them), so links are built from the host the request came in on.
 *
 * Only paid members (and staff) get in: everyone else is sent to the hub to
 * pay. Lesson content is also refused by grow-be without a membership.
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

  const token = (await cookies()).get("accessToken")?.value;
  const access = await checkLmsAccess(token);

  if (access === "signed-out") {
    const back = onLmsHost ? `https://${host}/` : "/lms";
    redirect(`${hub}/auth/login?redirect=${encodeURIComponent(back)}`);
  }
  if (access === "no-membership") {
    redirect(`${hub}/courses/checkout?from=lms`);
  }
  if (access === "unknown") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-xl font-bold">We couldn&apos;t check your membership</h1>
          <p className="mt-2 text-sm text-gray-600">
            Please refresh the page in a moment.
          </p>
        </div>
      </div>
    );
  }

  return <LmsShell base={base}>{children}</LmsShell>;
}
