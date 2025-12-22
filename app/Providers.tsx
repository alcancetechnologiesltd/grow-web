"use client";

import { ReactNode } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { AppInitializationProvider } from "./contexts/AppInitializationContext";
import AppGate from "./components/AppGate";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AppInitializationProvider>
        <AppGate>{children}</AppGate>
      </AppInitializationProvider>
    </AuthProvider>
  );
}
