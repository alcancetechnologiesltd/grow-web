"use client";

import { ReactNode } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./contexts/AuthContext";

function AuthRouteGuard({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!pathname) return;
    const isPublic = pathname === "/" || pathname.startsWith("/auth");
    if (auth.token && isPublic) {
      router.replace("/member-area");
    }
  }, [auth.token, pathname, router]);

  return <>{children}</>;
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AuthRouteGuard>{children}</AuthRouteGuard>
    </AuthProvider>
  );
}
