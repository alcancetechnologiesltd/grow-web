/** Gray placeholder block for loading skeletons. */
export function Bone({ className = "" }: { className?: string }) {
  return <div className={`rounded bg-gray-200 ${className}`} />;
}

/**
 * Wraps a skeleton: pulses (unless reduced motion is on) and tells screen
 * readers the page is loading. className styles the content box.
 */
export function SkeletonFrame({
  label = "Loading",
  className = "",
  children,
}: {
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="animate-pulse motion-reduce:animate-none"
    >
      <span className="sr-only">{label}…</span>
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    </div>
  );
}
