"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CreditCard, RefreshCw, Search } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import {
  dateTime,
  fetchPaymentSummary,
  fetchPayments,
  naira,
  recheckPayment,
  refundPayment,
  type PaymentRow,
  type PaymentSummary,
} from "../../../lib/ops-api";
import { Loading, Notice, PageTitle, Pill, Stat, btn, btnDanger, field, paymentTone } from "../ui";

const PAGE_SIZE = 25;
const STATUS_LABEL: Record<string, string> = {
  COMPLETE: "Paid",
  PENDING: "Waiting",
  FAILED: "Failed",
  ERRORED: "Amount mismatch",
  REFUNDED: "Refunded",
};

export default function PaymentsPage() {
  return (
    <Suspense>
      <Payments />
    </Suspense>
  );
}

/** Every payment, with re-check (missed confirmations) and refunds. */
function Payments() {
  const auth = useAuth();
  const token = auth?.token;
  const initial = useSearchParams()?.get("q") ?? "";
  const [search, setSearch] = useState(initial);
  const [query, setQuery] = useState(initial);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: PaymentRow[]; total: number; limit: number } | null>(null);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const [list, sum] = await Promise.all([
        fetchPayments(token, { search: query, status, page, limit: PAGE_SIZE }),
        fetchPaymentSummary(token, 30),
      ]);
      setData(list);
      setSummary(sum);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token, query, status, page]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const recheck = async (p: PaymentRow) => {
    setBusy(p.reference);
    setError(null);
    setNotice(null);
    try {
      const r = await recheckPayment(token, p.reference);
      setNotice(
        r.status === "COMPLETE" && r.before !== "COMPLETE"
          ? `Confirmed: ${p.user.name || p.user.email} paid, and now has ${p.courseTitle ?? "the course"}.`
          : r.status === "COMPLETE"
            ? "Already paid and confirmed. Nothing to fix."
            : `The payment provider says this payment is ${String(r.provider ?? r.status).toLowerCase()}. No money was taken, so nothing changed.`,
      );
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const refund = async (p: PaymentRow) => {
    const reason = window.prompt(
      `Record a refund of ${naira(p.amountNgn)} to ${p.user.name || p.user.email}?\n\nReturn the money in the payment dashboard first; this marks the payment refunded and removes their access to ${p.courseTitle ?? "the course"}.\n\nReason:`,
    );
    if (reason === null) return;
    setBusy(p.reference);
    setError(null);
    setNotice(null);
    try {
      await refundPayment(token, p.reference, reason);
      setNotice("Refund recorded and access removed.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      <PageTitle icon={CreditCard} title="Payments" subtitle="Course payments. Amounts are what was charged in naira." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Revenue, last 30 days" value={summary ? naira(summary.revenueNgn) : "–"} note={summary ? `${summary.completed} paid · today ${naira(summary.todayNgn)}` : undefined} />
        <Stat
          label="Checkout to payment"
          value={summary?.conversion != null ? `${Math.round(summary.conversion * 100)}%` : "–"}
          note={summary ? `${summary.started} checkouts started` : undefined}
        />
        <Stat
          label="Waiting over 30 min"
          value={summary?.staleLastWeek ?? "–"}
          tone={summary?.staleLastWeek ? "warn" : undefined}
          note="Abandoned, or a missed confirmation. Re-check to tell."
        />
        <Stat label="Failed or refunded" value={summary ? summary.failed + summary.refunded : "–"} tone={summary?.failed ? "bad" : undefined} note={summary ? `${summary.failed} failed · ${summary.refunded} refunded` : undefined} />
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">Search by reference, name or email</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Reference, name or email" className={`${field} w-full pl-9`} />
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className={field}
          >
            <option value="">All payments</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
      </div>

      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error" onRetry={load}>{error}</Notice>}

      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        {!data ? (
          <Loading label="Loading payments…" />
        ) : (
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-gray-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Buyer</th>
                <th className="py-2 pr-4 font-medium">Course</th>
                <th className="py-2 pr-4 text-right font-medium">Amount</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">When</th>
                <th className="py-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-600">No payments match.</td>
                </tr>
              ) : (
                data.items.map((p) => (
                  <tr key={p.id} className="border-t border-gray-100 align-top">
                    <td className="py-3 pr-4">
                      <Link href={`/su-area/users/${p.user.id}`} className="font-medium text-gray-900 hover:text-[#D84315] hover:underline">
                        {p.user.name || p.user.email || "Unknown"}
                      </Link>
                      <p className="text-xs text-gray-500">{p.user.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-gray-700">
                      {p.courseTitle ?? (p.channel ? p.channel.toLowerCase().replace(/_/g, " ") : "–")}
                      <p className="font-mono text-xs text-gray-500">{p.reference}</p>
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      {naira(p.amountNgn)}
                      {p.usd != null && <p className="text-xs text-gray-500">${p.usd}</p>}
                    </td>
                    <td className="py-3 pr-4">
                      <Pill tone={p.stale ? "warn" : paymentTone(p.status)}>{p.stale ? "Waiting (30 min+)" : STATUS_LABEL[p.status] ?? p.status}</Pill>
                    </td>
                    <td className="py-3 pr-4 text-gray-600" title={dateTime(p.createdAt)}>{timeAgo(p.createdAt)}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {p.reference.startsWith("COURSE.") && p.status !== "REFUNDED" && p.status !== "COMPLETE" && (
                          <button className={btn} disabled={busy === p.reference} onClick={() => recheck(p)} title="Ask the payment provider again">
                            <RefreshCw className={`h-4 w-4 ${busy === p.reference ? "animate-spin" : ""}`} aria-hidden />
                            Re-check
                          </button>
                        )}
                        {p.status === "COMPLETE" && (
                          <button className={btnDanger} disabled={busy === p.reference} onClick={() => refund(p)}>
                            Record refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
        {data && data.total > data.limit && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>Page {page} of {pages} · {data.total.toLocaleString()} payments</span>
            <div className="flex gap-2">
              <button className={btn} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <button className={btn} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
