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
  Trophy,
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LogoutModal from "../components/LogoutModal";
import ProtectedRoute from "../components/ProtectedRoute";
import PWAInstallGate from "../components/PWAInstallGate";
import PWAUpdateNotification from "../components/PWAUpdateNotification";
import { useAuth } from "../contexts/AuthContext";
import { usePathname } from "next/navigation";
import { usePWAUpdate } from "../../lib/pwa-update-hook";

interface MemberLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: "Dashboard", href: "/member-area", icon: Home },
  { name: "My Courses", href: "/member-area/users-courses", icon: BookOpen },
  { name: "Progress", href: "/member-area/progress", icon: BarChart3 },
  { name: "Profile", href: "/member-area/profile", icon: User },
  { name: "Certificates", href: "/member-area/certificates", icon: Trophy },
  { name: "Purchases", href: "/member-area/billing", icon: CreditCard },
  { name: "Settings", href: "/member-area/settings", icon: Settings },
];

export default function MemberLayout({ children }: MemberLayoutProps) {
  /**
   * `MemberLayout` — layout for authenticated member area with sidebar navigation.
   * Protected by RBAC - accessible to USER, TUTOR, ADMIN, and SUPERADMIN roles.
   *
   * @param props - MemberLayoutProps with `children`.
   * @returns {JSX.Element} The member-area layout.
   */
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const auth = useAuth();
  const pathname = usePathname();

  // PWA update detection
  const { updateAvailable, applyUpdate, dismissUpdate } = usePWAUpdate();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 lg:flex">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:translate-x-0 lg:shadow-none lg:h-screen ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full overflow-y-auto">
            {/* Logo */}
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
                    style={{ color: "#D84315" }}
                  >
                    Grow
                  </span>
                  <span
                    className="text-xs leading-none"
                    style={{ color: "#666666" }}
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

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#D84315] text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Logout */}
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

        {/* Main content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top bar */}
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
                  href="/member-area/profile"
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
                    <div className="w-8 h-8 bg-[#D84315] rounded-full flex items-center justify-center">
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

          {/* Page content */}
          <main className="p-4 sm:p-6 flex-1 overflow-auto custom-scrollbar">
            {children}
          </main>
        </div>
        <LogoutModal
          isOpen={showLogoutModal}
          onClose={() => setShowLogoutModal(false)}
        />

        {/* PWA Install Gate - Only shows for authenticated users */}
        <PWAInstallGate />

        {/* PWA Update Notification - Shows when update is available */}
        {updateAvailable && (
          <PWAUpdateNotification
            onRefresh={applyUpdate}
            onDismiss={dismissUpdate}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
