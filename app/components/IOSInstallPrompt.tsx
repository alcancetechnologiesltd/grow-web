/**
 * iOS PWA Install Instructions
 *
 * Shows manual install instructions for iOS Safari users
 * since iOS doesn't support the beforeinstallprompt API
 */

"use client";

import { Share, X } from "lucide-react";

interface IOSInstallProps {
  onClose: () => void;
}

export default function IOSInstallPrompt({ onClose }: IOSInstallProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 hover:bg-[#BF360C]/10"
          aria-label="Close"
        >
          <X className="h-5 w-5 text-[#BF360C]" />
        </button>

        {/* Content */}
        <div className="mb-4 flex items-center justify-center">
          <div className="rounded-full bg-[#BF360C]/10 p-3">
            <Share className="h-8 w-8 text-[#BF360C]" />
          </div>
        </div>

        <h2 className="mb-2 text-center text-xl font-bold text-[#BF360C]">
          Install Grow App
        </h2>

        <p className="mb-6 text-center text-sm text-gray-600">
          Get quick access to your courses anytime. Install our app on your
          iPhone or iPad.
        </p>

        {/* Instructions */}
        <div className="space-y-4 rounded-lg bg-[#BF360C]/10 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#BF360C] text-xs font-bold text-white">
              1
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                Tap the <strong>Share</strong> button{" "}
                <Share className="inline-block h-4 w-4" /> in Safari
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#BF360C] text-xs font-bold text-white">
              2
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                Scroll down and tap <strong>"Add to Home Screen"</strong>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#BF360C] text-xs font-bold text-white">
              3
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900">
                Tap <strong>"Add"</strong> to finish
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={onClose}
            className="w-full rounded-lg bg-[#BF360C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#9a2a08]"
          >
            Got it!
          </button>
          <button
            onClick={onClose}
            className="w-full rounded-lg px-4 py-2 text-sm text-[#BF360C] hover:bg-[#BF360C]/10"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
