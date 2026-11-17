"use client";

import { useState } from "react";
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
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LogoutModal from "../components/LogoutModal";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../contexts/AuthContext";
import { usePathname } from "next/navigation";

interface MemberLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: "Dashboard", href: "/su-area", icon: Home },
  { name: "Courses", href: "/su-area/courses", icon: BookOpen },
  { name: "User Management", href: "/su-area/users", icon: Users },
  { name: "Analytics", href: "/su-area/analytics", icon: BarChart3 },
  { name: "Profile", href: "/su-area/profile", icon: User },
  { name: "System Settings", href: "/su-area/settings", icon: Settings },
];

export default function SUMemberLayout({ children }: MemberLayoutProps) {
  /**
   * `SuperAdminLayout` — layout for authenticated super admin area with sidebar navigation.
   * Protected by RBAC - accessible to SUPERADMIN role only.
   */
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const auth = useAuth();
  const pathname = usePathname();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 lg:flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:translate-x-0 lg:shadow-none lg:h-screen ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full overflow-y-auto">
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src="/images/icons/alcance-in.png"
                  alt="Alcance Technologies Logo"
                  width={120}
                  height={40}
                  priority
                  className="h-6 w-auto"
                />
                <div className="flex flex-col leading-none">
                  <span
                    className="text-lg font-bold leading-none"
                    style={{ color: "var(--accent)" }}
                  >
                    Grow
                  </span>
                  <span
                    className="text-xs leading-none"
                    style={{ color: "var(--muted-text)" }}
                  >
                    with AlcanceNG
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <nav
              role="navigation"
              aria-label="Super admin navigation"
              className="flex-1 px-4 py-6 space-y-2"
            >
              {navigation.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/su-area" && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.name}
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
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <Menu className="h-6 w-6" />
              </button>

              <div className="flex items-center gap-4 ml-auto">
                <Link
                  href="/su-area/profile"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {auth.user?.name ||
                      auth.user?.firstName + " " + auth.user?.lastName ||
                      "User"}
                  </span>
                  {auth.user?.avatar ? (
                    <Image
                      src={auth.user.avatar}
                      alt="Profile"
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
                        {(() => {
                          const name: string =
                            auth.user?.name ||
                            auth.user?.firstName + " " + auth.user?.lastName ||
                            "User";
                          const initials = name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2);
                          return initials || "U";
                        })()}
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
