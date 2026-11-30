/** Small building blocks shared by the super admin tools. */
import { Loader2 } from "lucide-react";

export const btn =
  "inline-flex items-center justify-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315]/40 disabled:opacity-50";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded bg-[#BF360C] px-3 py-2 text-sm font-semibold text-white hover:bg-[#A62F0A] focus:outline-none focus:ring-2 focus:ring-[#D84315]/40 focus:ring-offset-2 disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded border border-red-200 bg-white px-3 py-2 text-sm text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300 disabled:opacity-50";
export const field =
  "rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]/30";

export function Card({ title, action, children, className = "" }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg bg-white shadow ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-3">
          {title && <h2 className="font-semibold text-gray-900">{title}</h2>}
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Stat({ label, value, note, tone }: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: "good" | "warn" | "bad" }) {
  const color = tone === "bad" ? "text-red-700" : tone === "warn" ? "text-amber-700" : tone === "good" ? "text-green-700" : "text-gray-900";
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <p className="text-sm text-gray-600">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}

const PILL: Record<string, string> = {
  good: "bg-green-100 text-green-800",
  warn: "bg-amber-100 text-amber-800",
  bad: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-800",
  muted: "bg-gray-100 text-gray-700",
};
export function Pill({ tone = "muted", children }: { tone?: keyof typeof PILL; children: React.ReactNode }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${PILL[tone]}`}>{children}</span>;
}

export function Notice({ kind, children, onRetry }: { kind: "ok" | "error"; children: React.ReactNode; onRetry?: () => void }) {
  return kind === "ok" ? (
    <div role="status" className="rounded border border-green-100 bg-green-50 p-3 text-sm text-green-800">{children}</div>
  ) : (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
      <span>{children}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="rounded border border-red-200 bg-white px-3 py-1 text-red-700 hover:bg-red-50">
          Try again
        </button>
      )}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p className="py-8 text-center text-gray-600">
      <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
      {label}
    </p>
  );
}

export function PageTitle({ icon: Icon, title, subtitle, action }: { icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; title: string; subtitle?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Icon className="h-6 w-6 text-gray-700" aria-hidden />
        <div>
          <h1 className="text-xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}


export const paymentTone = (s: string): keyof typeof PILL =>
  s === "COMPLETE" ? "good" : s === "PENDING" ? "warn" : s === "REFUNDED" ? "info" : "bad";
