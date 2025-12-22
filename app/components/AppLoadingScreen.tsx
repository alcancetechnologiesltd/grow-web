"use client";

import { Loader2 } from "lucide-react";

interface AppLoadingScreenProps {
  message?: string;
}

export default function AppLoadingScreen({
  message = "loading...",
}: AppLoadingScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#D84315]" />
        <p className="text-gray-600 text-sm">{message}</p>
      </div>
    </div>
  );
}
