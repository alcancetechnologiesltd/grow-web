"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Receipt } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  formatDate,
  formatNgn,
  formatUsd,
  getMyPayments,
  learningUrl,
  Payment,
} from "../../../lib/purchases-api";

const STATUS_STYLE: Record<string, string> = {
  COMPLETE: "bg-green-50 text-green-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
  ERRORED: "bg-red-50 text-red-700",
};

/**
 * Purchases: every course bought (one-time payments, nothing renews), plus
 * any payments from the discontinued all-access membership.
 */
export default function BillingPage() {
  const auth = useAuth();
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    setError(null);
    try {
      setPayments((await getMyPayments(auth.token)).payments);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [auth?.token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
        <p className="mt-1 text-sm text-gray-600">
          Each course is a one-time payment and stays yours for good. Nothing
          renews and no card is kept on file.
        </p>
      </header>

      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}{" "}
          <button onClick={load} className="ml-2 underline">
            Retry
          </button>
        </div>
      )}

      {payments === null && !error ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading
          purchases…
        </div>
      ) : payments && payments.length === 0 ? (
        <section className="rounded-lg bg-white p-6 text-center shadow">
          <Receipt className="mx-auto h-10 w-10 text-gray-300" aria-hidden />
          <p className="mt-3 text-gray-700">You haven&apos;t bought a course yet.</p>
          <Link
            href="/courses"
            className="mt-4 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
          >
            Browse courses
          </Link>
        </section>
      ) : payments ? (
        <section className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Payments</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Item</th>
                  <th className="py-2 pr-4 font-medium">Amount</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.reference} className="border-t">
                    <td className="py-2 pr-4 whitespace-nowrap text-gray-700">
                      {formatDate(p.date)}
                    </td>
                    <td className="py-2 pr-4 text-gray-700">
                      {p.kind === "course" &&
                      p.courseId &&
                      p.status === "COMPLETE" ? (
                        <a
                          href={learningUrl(p.courseId)}
                          className="text-[#D84315] hover:underline"
                        >
                          {p.description}
                        </a>
                      ) : (
                        p.description
                      )}
                      {p.usd != null ? ` (${formatUsd(p.usd)})` : ""}
                    </td>
                    <td className="py-2 pr-4 whitespace-nowrap text-gray-900">
                      {formatNgn(p.amountNgn)}
                    </td>
                    <td className="py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          STATUS_STYLE[p.status] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {p.status === "COMPLETE"
                          ? "Paid"
                          : p.status.charAt(0) +
                            p.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
