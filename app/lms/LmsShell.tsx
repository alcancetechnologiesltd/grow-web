"use client";

import { createContext, useContext } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { HUB_URL } from "../../lib/lms";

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

  return (
    <LmsBaseContext.Provider value={base}>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
            <Link href={base || "/"} className="flex items-baseline gap-2">
              <span className="text-lg font-bold" style={{ color: "#D84315" }}>
                Grow
              </span>
              <span className="text-sm font-medium text-gray-600">
                Learning
              </span>
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link
                href={base || "/"}
                className="text-gray-700 hover:text-gray-900"
              >
                My learning
              </Link>
              <a
                href={`${HUB_URL}/member-area/progress`}
                className="hidden text-gray-700 hover:text-gray-900 sm:inline"
              >
                Progress
              </a>
              <a
                href={`${HUB_URL}/member-area/billing`}
                className="hidden text-gray-700 hover:text-gray-900 sm:inline"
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
                  className="flex items-center gap-1 text-gray-600 hover:text-gray-900"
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
          {!auth?.token ? (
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
