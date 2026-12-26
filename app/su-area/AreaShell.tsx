"use client";

import { useEffect, useRef, useState } from "react";
import {
  Home,
  BookOpen,
  BarChart3,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Users,
  Mail,
  CreditCard,
  History,
  ClipboardCheck,
  Award,
  Activity,
  FileWarning,
  Lightbulb,
  TicketPercent,
  Megaphone,
} from "lucide-react";
import Link from "next/link";
import BrandLogo from "../components/BrandLogo";
import LogoutModal from "../components/LogoutModal";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../contexts/AuthContext";
import { usePathname } from "next/navigation";

interface MemberLayoutProps {
  children: React.ReactNode;
}

/** The sidebar, grouped so the tools are easy to find. */
const navigation: {
  section?: string;
  name: string;
  href: string;
  icon: typeof Home;
}[] = [
  { name: "Dashboard", href: "/su-area", icon: Home },
  {
    section: "Learners",
    name: "User Management",
    href: "/su-area/users",
    icon: Users,
  },
  { name: "Project reviews", href: "/su-area/reviews", icon: ClipboardCheck },
  { name: "Certificates", href: "/su-area/certificates", icon: Award },
  {
    section: "Sales",
    name: "Payments",
    href: "/su-area/payments",
    icon: CreditCard,
  },
  { name: "Coupons", href: "/su-area/coupons", icon: TicketPercent },
  { section: "Marketing", name: "Email", href: "/su-area/emails", icon: Mail },
  { name: "Site banner", href: "/su-area/site", icon: Megaphone },
  {
    section: "Content",
    name: "Courses",
    href: "/su-area/courses",
    icon: BookOpen,
  },
  { name: "Content health", href: "/su-area/content", icon: FileWarning },
  {
    section: "Numbers",
    name: "Analytics",
    href: "/su-area/analytics",
    icon: BarChart3,
  },
  { name: "Insights", href: "/su-area/insights", icon: Lightbulb },
  {
    section: "System",
    name: "System health",
    href: "/su-area/health",
    icon: Activity,
  },
  { name: "Audit log", href: "/su-area/audit", icon: History },
  { name: "System Settings", href: "/su-area/settings", icon: Settings },
  { name: "Profile", href: "/su-area/profile", icon: User },
];

export default function SUMemberLayout({ children }: MemberLayoutProps) {
  /**
   * `SuperAdminLayout` — layout for authenticated super admin area with sidebar navigation.
   * Protected by RBAC - accessible to SUPERADMIN role only.
   */
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const auth = useAuth();
  const pathname = usePathname();

  const u = auth.user;
  const displayName: string =
    (typeof u?.name === "string" && u.name.trim()) ||
    [u?.firstName, u?.lastName].filter(Boolean).join(" ") ||
    u?.email ||
    "User";
  const avatarUrl: string | undefined = u?.avatarUrl || u?.avatar || undefined;
  const initials =
    displayName
      .split(/[\s@.]+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  // Close the mobile sidebar on Escape.
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSidebarOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 text-gray-900 [color-scheme:light] lg:flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-[transform,visibility] duration-300 ease-in-out lg:sticky lg:top-0 lg:translate-x-0 lg:shadow-none lg:h-screen ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full max-lg:invisible"
          }`}
        >
          <div className="flex flex-col h-full overflow-y-auto">
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
              <Link href="/" aria-label="Grow with AlcanceNG home">
                <BrandLogo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            <nav
              role="navigation"
              aria-label="Super admin navigation"
              className="flex-1 px-4 py-4 space-y-1"
            >
              {navigation.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/su-area" &&
                    pathname.startsWith(`${item.href}/`));
                return (
                  <div key={item.name}>
                    {item.section && (
                      <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {item.section}
                      </p>
                    )}
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: "var(--accent)" }
                          : undefined
                      }
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  </div>
                );
              })}
            </nav>

            <div className="p-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                disabled={auth.isLoggingOut}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                <LogOut className="h-5 w-5" />
                {auth.isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
            <div className="flex items-center h-16 px-4 sm:px-6">
              <button
                type="button"
                ref={menuButton}
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                aria-expanded={sidebarOpen}
                className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              >
                <Menu className="h-6 w-6" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-4 ml-auto">
                <Link
                  href="/su-area/profile"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {displayName}
                  </span>
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt=""
                      width={32}
                      height={32}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      <span className="text-white text-sm font-medium">
                        {initials}
                      </span>
                    </div>
                  )}
                </Link>
              </div>
            </div>
          </div>

          <main className="p-4 sm:p-6 flex-1 overflow-auto custom-scrollbar">
            {children}
          </main>
        </div>
        <LogoutModal
          isOpen={showLogoutModal}
          onClose={() => setShowLogoutModal(false)}
        />
      </div>
    </ProtectedRoute>
  );
}
