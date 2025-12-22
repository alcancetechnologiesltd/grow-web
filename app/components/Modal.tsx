"use client";

import { useEffect } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}

export default function Modal({
  isOpen,
  onClose,
  children,
  title,
}: ModalProps) {
  /**
   * `Modal` — accessible modal wrapper handling Escape to close and scroll lock.
   * Use for small dialogs; avoid placing heavy logic inside modal content.
   *
   * @param props - ModalProps controlling visibility and callbacks.
   * @returns {JSX.Element | null} The modal or null when closed.
   */
  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div
        className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded px-3 py-1 text-sm font-medium text-[#D84315] hover:text-[#BF360C] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
          aria-label="Close modal"
        >
          Back
        </button>

        {/* Title */}
        {title && (
          <h2
            id="modal-title"
            className="mb-6 text-2xl font-bold text-gray-900"
          >
            {title}
          </h2>
        )}

        {/* Content */}
        {children}
      </div>
    </div>
  );
}
