"use client";

import { ReactNode } from "react";
import { useAppInitialization } from "../contexts/AppInitializationContext";
import AppLoadingScreen from "./AppLoadingScreen";

interface AppGateProps {
  children: ReactNode;
  loadingMessage?: string;
}

export default function AppGate({ children, loadingMessage }: AppGateProps) {
  const { isInitializing, initializationError } = useAppInitialization();

  if (isInitializing) {
    return <AppLoadingScreen message={loadingMessage} />;
  }

  if (initializationError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="text-red-500 text-lg font-semibold mb-2">
            Initialization Error
          </div>
          <p className="text-gray-600 text-sm mb-4">{initializationError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#D84315] text-white rounded-lg hover:bg-[#C0392B] transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
