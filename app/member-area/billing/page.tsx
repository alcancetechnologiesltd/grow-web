"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  cancelRenewal,
  formatDate,
  formatNgn,
  formatUsd,
  getMyMembership,
  getPricing,
  MyMembership,
  Pricing,
  resumeRenewal,
} from "../../../lib/membership-api";

const LAPSE_TEXT: Record<string, string> = {
  payment_failed:
    "Your last renewal payment failed, so access is paused. Renew to continue.",
  cancelled: "Your membership ended because automatic renewal was turned off.",
  no_card: "Your membership ended because there was no saved card to renew it.",
};

const PAYMENT_LABEL: Record<string, string> = {
  initial: "Full access",
  monthly: "Renewal",
  renewal: "Monthly renewal",
};

const STATUS_STYLE: Record<string, string> = {
  COMPLETE: "bg-green-50 text-green-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
  ERRORED: "bg-red-50 text-red-700",
};

export default function BillingPage() {
  const auth = useAuth();
  const [data, setData] = useState<MyMembership | null>(null);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    setLoading(true);
    setError(null);
    try {
      const [m, p] = await Promise.all([
        getMyMembership(auth.token),
        getPricing(),
      ]);
      setData(m);
      setPricing(p);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [auth?.token]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleRenewal = async (on: boolean) => {
    if (
      !on &&
      !window.confirm(
        "Turn off automatic renewal? You keep access until the end of the period you've paid for.",
      )
    )
      return;
    setBusy(true);
    setError(null);
    try {
      setData(
        on
          ? await resumeRenewal(auth?.token)
          : await cancelRenewal(auth?.token),
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const m = data?.membership;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing</h1>
        <p className="mt-1 text-sm text-gray-600">
          Your membership, renewal and payments.
        </p>
      </div>

      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading…
        </div>
      ) : !m ? (
        <section className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">
            No membership yet
          </h2>
          {pricing && (
            <p className="mt-2 text-sm text-gray-600">
              Get every course for {formatUsd(pricing.initial.usd)} (
              {formatNgn(pricing.initial.ngn)} today) for{" "}
              {pricing.initial.months} months, then{" "}
              {formatUsd(pricing.monthly.usd)} a month.
            </p>
          )}
          <Link
            href="/courses/checkout"
            className="mt-4 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
          >
            Get full access
          </Link>
        </section>
      ) : (
        <section className="rounded-lg bg-white p-6 shadow">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">
              All-access membership
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                m.active
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {m.active ? "Active" : "Inactive"}
            </span>
          </div>

          {m.active ? (
            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-gray-500">Access until</dt>
                <dd className="font-medium text-gray-900">
                  {formatDate(m.accessUntil)}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Next charge</dt>
                <dd className="font-medium text-gray-900">
                  {m.autoRenew && m.nextChargeAt && m.nextChargeUsd != null
                    ? `${formatUsd(m.nextChargeUsd)} on ${formatDate(m.nextChargeAt)}`
                    : !m.card
                      ? "Not automatic: we'll email you before access ends"
                      : "None, renewal is off"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Card</dt>
                <dd className="flex items-center gap-2 font-medium text-gray-900">
                  <CreditCard className="h-4 w-4 text-gray-500" aria-hidden />
                  {m.card
                    ? `${m.card.brand ?? "Card"} ending ${m.card.last4}`
                    : "No saved card"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Member since</dt>
                <dd className="font-medium text-gray-900">
                  {formatDate(m.startedAt)}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-gray-700">
              {LAPSE_TEXT[m.lapseReason ?? ""] ??
                "Your access has ended. Renew to continue learning."}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {!m.active ? (
              <Link
                href="/courses/checkout"
                className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
              >
                Renew access
                {pricing ? ` (${formatUsd(pricing.monthly.usd)})` : ""}
              </Link>
            ) : !m.card ? (
              // Paid without a card: nothing renews automatically.
              <Link
                href="/courses/checkout"
                className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
              >
                Renew now
                {pricing ? ` (${formatUsd(pricing.monthly.usd)} for a month)` : ""}
              </Link>
            ) : m.autoRenew ? (
              <button
                onClick={() => toggleRenewal(false)}
                disabled={busy}
                className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel automatic renewal
              </button>
            ) : (
              <button
                onClick={() => toggleRenewal(true)}
                disabled={busy || !m.card}
                className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                Turn renewal back on
              </button>
            )}
          </div>
        </section>
      )}

      {data && data.payments.length > 0 && (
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
                {data.payments.map((p) => (
                  <tr key={p.reference} className="border-t">
                    <td className="py-2 pr-4 text-gray-700">
                      {formatDate(p.date)}
                    </td>
                    <td className="py-2 pr-4 text-gray-700">
                      {PAYMENT_LABEL[p.kind ?? ""] ?? "Membership"}
                      {p.usd != null ? ` (${formatUsd(p.usd)})` : ""}
                    </td>
                    <td className="py-2 pr-4 text-gray-900">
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
      )}
    </div>
  );
}
