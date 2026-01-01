import React from "react";

interface SectionShellProps {
  state: "loading" | "success" | "error";
  children?: React.ReactNode;
  title?: React.ReactNode;
  className?: string;
  minHeight?: string; // css value for min-height, e.g. '200px'
  onRetry?: () => void;
  errorMessage?: string;
}

export function SectionShell({
  state,
  children,
  title,
  className = "",
  minHeight,
  onRetry,
  errorMessage,
}: SectionShellProps) {
  return (
    <section
      className={`bg-white rounded-lg shadow-sm p-4 sm:p-6 ${className}`}
      style={minHeight ? { minHeight } : undefined}
    >
      {title}

      {state === "loading" && (
        <div className="mt-3">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-6 bg-gray-200 rounded" />
            <div className="h-6 bg-gray-200 rounded w-5/6" />
          </div>
        </div>
      )}

      {state === "error" && (
        <div className="mt-3 flex flex-col gap-3 items-start">
          <div className="text-sm text-red-600">
            {errorMessage || "Failed to load."}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRetry}
              className="px-3 py-1.5 bg-[#D84315] text-white rounded-md text-sm"
            >
              Refresh
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 border rounded-md text-sm"
            >
              Reload Page
            </button>
          </div>
        </div>
      )}

      {state === "success" && <div className="mt-3">{children}</div>}
    </section>
  );
}

export default SectionShell;
