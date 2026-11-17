import Link from "next/link";
import BrandLogo from "../components/BrandLogo";

/**
 * Sign in, sign up, reset and verify pages: a slim branded bar (no log-in
 * buttons, since these pages are the log-in) above the form.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-335 items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Grow with AlcanceNG home">
            <BrandLogo size="sm" />
          </Link>
          <Link
            href="/courses"
            className="text-sm font-medium text-gray-700 hover:text-[#D84315]"
          >
            Browse courses
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
