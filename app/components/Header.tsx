"use client";

import { useState } from "react";
import { Search, Menu, X, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { LMS_URL } from "../../lib/lms";
import BrandLogo from "./BrandLogo";
import AuthModals from "./AuthModals";

/**
 * The public site header (home, catalogue, course pages, checkout, legal).
 * The brand and layout stay the same everywhere; the links change with the
 * visitor: signed-out visitors see Log in and Sign up, learners see their
 * learning, dashboard and Sign out.
 */
export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { token, authReady, openLogin, openSignup, logout, isLoggingOut } =
    useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const signedIn = Boolean(token);

  const closeMenu = () => setMobileMenuOpen(false);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    closeMenu();
    router.push(q ? `/courses?q=${encodeURIComponent(q)}` : "/courses");
  };

  const handleSignOut = async () => {
    closeMenu();
    await logout();
    router.push("/");
  };

  const navLink = (active: boolean) =>
    `rounded px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 ${
      active ? "text-[#D84315]" : "text-gray-700 hover:text-[#D84315]"
    }`;
  const onCourses = pathname === "/courses" || pathname.startsWith("/courses/");

  const searchForm = (id: string) => (
    <form role="search" onSubmit={handleSearch} className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search courses
      </label>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      />
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search courses"
        enterKeyHint="search"
        className="w-full rounded-full border border-gray-300 bg-white py-2.5 pl-12 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex h-18 max-w-335 items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Grow with AlcanceNG home" className="shrink-0">
          <BrandLogo />
        </Link>

        <div className="mx-6 hidden max-w-xl flex-1 md:flex">
          {searchForm("header-search")}
        </div>

        <nav aria-label="Main" className="flex items-center gap-3">
          <Link href="/courses" className={`hidden md:block ${navLink(onCourses)}`}>
            Courses
          </Link>
          {!authReady ? (
            // Session not read yet: hold the space, show neither state.
            <span aria-hidden="true" className="hidden h-10 w-44 md:block" />
          ) : signedIn ? (
            <>
              <a href={LMS_URL} className={`hidden md:block ${navLink(false)}`}>
                My learning
              </a>
              <Link
                href="/dashboard"
                className="hidden rounded border-2 border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 md:block"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isLoggingOut}
                className="hidden items-center gap-1 rounded px-2 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D84315] disabled:opacity-50 md:flex"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {isLoggingOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={openLogin}
                data-ga-event="cta_click"
                data-ga-label="header_log_in"
                className="hidden rounded border-2 border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 md:block"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={openSignup}
                data-ga-event="cta_click"
                data-ga-label="header_sign_up"
                className="hidden rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 md:block"
              >
                Sign up
              </button>
            </>
          )}
          <button
            type="button"
            className="rounded p-2 text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 md:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-menu" className="border-t border-gray-200 bg-white md:hidden">
          <div className="mx-auto max-w-335 space-y-4 px-4 py-4 sm:px-6">
            {searchForm("mobile-search")}
            <nav aria-label="Mobile" className="flex flex-col">
              <Link
                href="/courses"
                onClick={closeMenu}
                className="rounded px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-[#D84315]"
              >
                Courses
              </Link>
              {signedIn && (
                <>
                  <a
                    href={LMS_URL}
                    onClick={closeMenu}
                    className="rounded px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-[#D84315]"
                  >
                    My learning
                  </a>
                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="rounded px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-[#D84315]"
                  >
                    Dashboard
                  </Link>
                </>
              )}
            </nav>
            <div className="flex flex-col gap-3 border-t border-gray-200 pt-4">
              {!authReady ? null : signedIn ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                  className="flex w-full items-center justify-center gap-2 rounded border-2 border-gray-900 px-4 py-3 text-base font-medium text-gray-900 hover:bg-gray-100 disabled:opacity-50"
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                  {isLoggingOut ? "Signing out…" : "Sign out"}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      openLogin();
                    }}
                    data-ga-event="cta_click"
                    data-ga-label="mobile_menu_log_in"
                    className="w-full rounded border-2 border-gray-900 px-4 py-3 text-base font-medium text-gray-900 hover:bg-gray-100"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      openSignup();
                    }}
                    data-ga-event="cta_click"
                    data-ga-label="mobile_menu_sign_up"
                    className="w-full rounded bg-[#D84315] px-4 py-3 text-base font-medium text-white hover:bg-[#BF360C]"
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      <AuthModals />
    </header>
  );
}
