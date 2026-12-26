"use client";

import { Loader2 } from "lucide-react";

interface AppLoadingScreenProps {
  message?: string;
}

/**
 * Full-screen loading state. It stays blank for the first 600ms, so a quick
 * check (e.g. reading the stored session when the installed app opens)
 * never flashes a spinner; pure CSS, so it also works before hydration.
 */
export default function AppLoadingScreen({
  message = "loading...",
}: AppLoadingScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center app-loading-delayed" role="status">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#D84315]" />
        <p className="text-gray-600 text-sm">{message}</p>
      </div>
    </div>
  );
}
