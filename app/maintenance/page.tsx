import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { apiKeyHeaders } from "@/lib/backend";
import BrandLogo from "../components/BrandLogo";

export const metadata: Metadata = { title: "Down for maintenance", robots: { index: false } };
export const dynamic = "force-dynamic";

const API_BASE = (process.env.API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");
const SUPPORT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "help@alcancetech.com";

/**
 * Shown to everyone but admins while maintenance mode is on, and to everyone
 * when grow-be can't be reached (proxy.ts rewrites here with
 * ?reason=unavailable). Reloads itself, so visitors land back on the page
 * they wanted once Grow is up again.
 */
export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const outage = (await searchParams).reason === "unavailable";
  let message = "";
  let endsAt: string | null = null;
  if (!outage) {
    try {
      const res = await fetch(`${API_BASE}/api/v1/site/status`, {
        headers: apiKeyHeaders(),
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
      const d = await res.json();
      message = d?.maintenance?.message ?? "";
      endsAt = d?.maintenance?.endsAt ?? null;
    } catch {
      /* default text */
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      {/* Try again every minute; the visitor's URL is the page they wanted. */}
      <meta httpEquiv="refresh" content={outage ? "60" : "300"} />
      <div className="max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="flex justify-center"><BrandLogo /></div>
        <Wrench className="mx-auto mt-8 h-10 w-10 text-[#D84315]" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          {outage ? "We’ll be right back" : "We’re making Grow better"}
        </h1>
        <p className="mt-3 text-gray-600">
          {outage
            ? "Grow is down for maintenance at the moment. We’re working on it and expect to be back shortly. Your courses, progress and certificates are safe."
            : message || "Grow is down for a short maintenance. Your courses and progress are safe."}
        </p>
        {endsAt && (
          <p className="mt-2 text-sm text-gray-500">
            Back by {new Date(endsAt).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", day: "numeric", month: "short", timeZone: "Africa/Lagos" })} (Lagos time).
          </p>
        )}
        <p className="mt-4 text-sm text-gray-500">
          This page checks again by itself every {outage ? "minute" : "few minutes"}, so you can leave it open.
        </p>
        <p className="mt-6 text-sm text-gray-500">
          Need help? <a href={`mailto:${SUPPORT}`} className="font-medium text-[#D84315] hover:underline">{SUPPORT}</a>
        </p>
      </div>
    </main>
  );
}
