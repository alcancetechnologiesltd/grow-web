"use client";

import { createContext, useContext } from "react";
import Link from "next/link";
import { Loader2, LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { HUB_URL } from "../../lib/lms";
import BrandLogo from "../components/BrandLogo";

/** "" on lms.alcance.ng, "/lms" when the LMS is opened on the hub. */
const LmsBaseContext = createContext("/lms");
export const useLmsBase = () => useContext(LmsBaseContext);

export default function LmsShell({
  base,
  children,
}: {
  base: string;
  children: React.ReactNode;
}) {
  const auth = useAuth();
  // Until the stored session has been read, don't claim the user is signed out.
  const ready = auth.authReady;

  return (
    <LmsBaseContext.Provider value={base}>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
          <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2">
            <Link href={base || "/"} aria-label="Grow Learning home">
              <BrandLogo size="sm" label="Learning" />
            </Link>
            <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:gap-x-4">
              <Link
                href={base || "/"}
                className="py-1 text-gray-700 hover:text-gray-900"
              >
                My learning
              </Link>
              <a
                href={`${HUB_URL}/member-area/progress`}
                className="py-1 text-gray-700 hover:text-gray-900"
              >
                Progress
              </a>
              <a
                href={`${HUB_URL}/member-area/billing`}
                className="py-1 text-gray-700 hover:text-gray-900"
              >
                Purchases
              </a>
              {auth?.token && (
                <button
                  type="button"
                  onClick={async () => {
                    await auth.logout();
                    window.location.href = HUB_URL;
                  }}
                  className="flex items-center gap-1 p-1 text-gray-600 hover:text-gray-900"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              )}
            </nav>
          </div>
        </header>

        <main>
          {!ready ? (
            <Centered>
              <p
                className="inline-flex items-center gap-2 text-gray-600"
                role="status"
              >
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading…
              </p>
            </Centered>
          ) : !auth?.token ? (
            <Centered>
              <p className="text-gray-700">Sign in to continue learning.</p>
              <a
                href={`${HUB_URL}/auth/login?redirect=${encodeURIComponent(
                  typeof window !== "undefined"
                    ? window.location.href
                    : HUB_URL,
                )}`}
                className="mt-4 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
              >
                Sign in
              </a>
            </Centered>
          ) : (
            children
          )}
        </main>
      </div>
    </LmsBaseContext.Provider>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">{children}</div>
  );
}
