"use client";

import type { ReactNode } from "react";
import { Mail } from "lucide-react";

/**
 * The email route on the sign-in and sign-up screens. Google comes first;
 * this shows "or" and a "Continue with email" button, and the email form
 * (children) only once that is clicked. `open` starts true when Google
 * sign-in isn't available, so the form shows straight away.
 */
export default function EmailOption({
  open,
  onOpen,
  showDivider,
  children,
}: {
  open: boolean;
  onOpen: () => void;
  showDivider: boolean;
  children: ReactNode;
}) {
  return (
    <>
      {showDivider && (
        <div className="my-5 flex items-center" aria-hidden="true">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="px-4 text-sm text-gray-500">or</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>
      )}
      {open ? (
        children
      ) : (
        <button
          type="button"
          onClick={onOpen}
          aria-expanded={false}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white py-3 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
        >
          <Mail className="h-5 w-5 text-gray-500" aria-hidden="true" />
          Continue with email
        </button>
      )}
    </>
  );
}
