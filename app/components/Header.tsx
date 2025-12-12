"use client";

import { useState } from "react";
import { Search, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../contexts/AuthContext";

export default function Header() {
  /**
   * `Header` — top navigation bar containing logo, search and auth actions.
   * Keep rendering lightweight; avoid heavy computations during render.
   *
   * @returns {JSX.Element} The site header.
   */
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openLogin, openSignup } = useAuth();

  const handleOpenLogin = () => {
    setMobileMenuOpen(false);
    openLogin();
  };

  const handleOpenSignup = () => {
    setMobileMenuOpen(false);
    openSignup();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="mx-auto flex h-18 max-w-335 items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3">
          <Image
            src="/images/icons/alcance-in.png"
            alt="Alcance Technologies Logo"
            width={120}
            height={40}
            priority
            className="h-6 sm:h-8 md:h-10 lg:h-12 w-auto"
          />
          <div className="flex flex-col leading-none">
            <span
              className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold leading-none"
              style={{ color: "#D84315" }}
            >
              Grow
            </span>
            <span
              className="text-[10px] sm:text-xs md:text-sm leading-none"
              style={{ color: "#666666" }}
            >
              with AlcanceNG
            </span>
          </div>
        </Link>

        {/* Categories */}
        {/* <button className="hidden lg:flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded">
          Categories
        </button> */}

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-187.5 items-center mx-8">
          <div className="relative w-full">
            <Search
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search for anything"
              aria-label="Search for courses"
              className="w-full rounded-full border border-gray-300 bg-white py-3 pl-12 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
            />
          </div>
        </div>

        {/* Right Side Navigation */}
        <div className="flex items-center gap-4">
          <Link
            href="#"
            className="hidden lg:block text-sm font-medium text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded px-2 py-1"
          >
            Teach on Alcance
          </Link>
          <Link
            href="#"
            className="hidden md:block text-sm font-medium text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded px-2 py-1"
          >
            My Learning
          </Link>
          <button
            type="button"
            onClick={handleOpenLogin}
            className="hidden md:block rounded border-2 border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={handleOpenSignup}
            className="hidden md:block rounded px-4 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ backgroundColor: "#D84315" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#BF360C")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#D84315")
            }
          >
            Sign up
          </button>
          {/* Language Selector - Commented out for now, might use later
          <button
            className="hidden md:block p-2 text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
            aria-label="Change language"
          >
            <Globe className="h-6 w-6" />
          </button>
          */}
          <button
            type="button"
            className="md:hidden p-2 text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="md:hidden border-t bg-white"
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto max-w-335 px-6 py-4 space-y-4">
            {/* Mobile Search */}
            <div className="relative w-full">
              <Search
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search for anything"
                aria-label="Search for courses"
                className="w-full rounded-full border border-gray-300 bg-white py-3 pl-12 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              />
            </div>

            {/* Mobile Links */}
            <nav className="flex flex-col space-y-3">
              <Link
                href="#"
                className="block px-4 py-2 text-base font-medium text-gray-700 hover:text-[#D84315] hover:bg-gray-50 rounded focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Categories
              </Link>
              <Link
                href="#"
                className="block px-4 py-2 text-base font-medium text-gray-700 hover:text-[#D84315] hover:bg-gray-50 rounded focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Teach on Alcance
              </Link>
              <Link
                href="#"
                className="block px-4 py-2 text-base font-medium text-gray-700 hover:text-[#D84315] hover:bg-gray-50 rounded focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                My Learning
              </Link>
            </nav>

            {/* Mobile Actions */}
            <div className="flex flex-col gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={handleOpenLogin}
                className="w-full rounded border-2 border-gray-900 px-4 py-3 text-base font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={handleOpenSignup}
                className="w-full rounded px-4 py-3 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2"
                style={{ backgroundColor: "#D84315" }}
              >
                Sign up
              </button>
              {/* Language Selector - Commented out for now, might use later
              <button
                className="w-full flex items-center justify-center gap-2 rounded border border-gray-300 px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                aria-label="Change language"
              >
                <Globe className="h-5 w-5" aria-hidden="true" />
                <span>English</span>
              </button>
              */}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
