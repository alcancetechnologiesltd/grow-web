"use client";

import { Search, ShoppingCart, Globe, Menu } from "lucide-react";
import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="mx-auto flex h-[72px] max-w-[1340px] items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex flex-col leading-tight">
          <span className="text-xl font-bold" style={{ color: "#D84315" }}>
            Grow with Alcance
          </span>
          <span className="text-xs" style={{ color: "#666666" }}>by Alcance Technologies</span>
        </Link>

        {/* Categories */}
        <button className="hidden lg:flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded">
          Categories
        </button>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-[750px] items-center mx-8">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" aria-hidden="true" />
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
            className="p-2 text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
            aria-label="Shopping cart"
          >
            <ShoppingCart className="h-6 w-6" />
          </button>
          <button className="hidden md:block rounded border-2 border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2">
            Log in
          </button>
          <button
            className="hidden md:block rounded px-4 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ backgroundColor: "#D84315" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#BF360C")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#D84315")}
          >
            Sign up
          </button>
          <button 
            className="hidden md:block p-2 text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
            aria-label="Change language"
          >
            <Globe className="h-6 w-6" />
          </button>
          <button 
            className="md:hidden p-2 text-gray-700 hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded"
            aria-label="Menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
