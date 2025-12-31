/**
 * PWA Update Notification Component
 *
 * Shows a non-blocking notification when a PWA update is available.
 * Never forces reload - always requires user consent.
 *
 * BEHAVIOR:
 * - Displays as a toast/banner
 * - Two actions: "Refresh" and "Later"
 * - Dismissible
 * - Accessible
 * - Non-intrusive
 *
 * SAFETY:
 * - Only reloads on user click
 * - Can be dismissed
 * - Persists across navigation
 * - Respects user choice
 */

"use client";

import { RefreshCw, X } from "lucide-react";

interface PWAUpdateNotificationProps {
  onRefresh: () => void;
  onDismiss: () => void;
}

export default function PWAUpdateNotification({
  onRefresh,
  onDismiss,
}: PWAUpdateNotificationProps) {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md sm:left-auto sm:right-4">
      <div className="rounded-lg bg-white p-4 shadow-2xl ring-1 ring-[#BF360C]/10">
        {/* Close button */}
        <button
          onClick={onDismiss}
          className="absolute right-2 top-2 rounded-full p-1 hover:bg-[#BF360C]/10"
          aria-label="Dismiss update notification"
        >
          <X className="h-4 w-4 text-[#BF360C]" />
        </button>

        {/* Content */}
        <div className="flex items-start gap-4 pr-6">
          <div className="shrink-0 rounded-full bg-[#BF360C]/10 p-3">
            <RefreshCw className="h-6 w-6 text-[#BF360C]" />
          </div>

          <div className="flex-1">
            <h3 className="text-sm font-semibold text-[#BF360C]">
              Update Available
            </h3>
            <p className="mt-1 text-xs text-gray-600">
              A new version of Grow is ready. Refresh to get the latest features
              and improvements.
            </p>

            {/* Action buttons */}
            <div className="mt-3 flex gap-2">
              <button
                onClick={onRefresh}
                className="rounded-lg bg-[#BF360C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9a2a08]"
                aria-label="Refresh to apply update"
              >
                Refresh Now
              </button>
              <button
                onClick={onDismiss}
                className="rounded-lg px-4 py-2 text-xs text-[#BF360C] hover:bg-[#BF360C]/10"
                aria-label="Dismiss and update later"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
