import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { apiKeyHeaders } from "@/lib/backend";
import BrandLogo from "../components/BrandLogo";

export const metadata: Metadata = { title: "Down for maintenance", robots: { index: false } };
export const dynamic = "force-dynamic";

const API_BASE = (process.env.API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");
const SUPPORT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "help@alcancetech.com";

/** Shown to everyone but admins while maintenance mode is on. */
export default async function MaintenancePage() {
  let message = "";
  let endsAt: string | null = null;
  try {
    const res = await fetch(`${API_BASE}/api/v1/site/status`, { headers: apiKeyHeaders(), cache: "no-store" });
    const d = await res.json();
    message = d?.maintenance?.message ?? "";
    endsAt = d?.maintenance?.endsAt ?? null;
  } catch {
    /* default text */
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="flex justify-center"><BrandLogo /></div>
        <Wrench className="mx-auto mt-8 h-10 w-10 text-[#D84315]" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">We&apos;re making Grow better</h1>
        <p className="mt-3 text-gray-600">
          {message || "Grow is down for a short maintenance. Your courses and progress are safe."}
        </p>
        {endsAt && (
          <p className="mt-2 text-sm text-gray-500">
            Back by {new Date(endsAt).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", day: "numeric", month: "short", timeZone: "Africa/Lagos" })} (Lagos time).
          </p>
        )}
        <p className="mt-6 text-sm text-gray-500">
          Need help? <a href={`mailto:${SUPPORT}`} className="font-medium text-[#D84315] hover:underline">{SUPPORT}</a>
        </p>
      </div>
    </main>
  );
}
