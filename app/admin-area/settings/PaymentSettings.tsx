"use client";

import { useCallback, useEffect, useState } from "react";
import { Banknote, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { formatNgn } from "../../../lib/purchases-api";

type Rate = { usdToNgn: number; rateSource: "admin" | "market" };

/**
 * Exchange rate used at checkout. Course prices are set in USD (per course,
 * in the course editor) and charged in naira at this rate: the live market
 * rate, or a fixed rate an admin sets here.
 */
export default function PaymentSettings() {
  const auth = useAuth();
  const [rate, setRate] = useState<Rate | null>(null);
  const [override, setOverride] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const headers = useCallback(
    (): Record<string, string> => ({
      "Content-Type": "application/json",
      ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    }),
    [auth?.token],
  );

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([
        fetch("/api/payments/rate", { cache: "no-store" }).then((x) => x.json()),
        fetch("/api/payments/settings", {
          headers: headers(),
          cache: "no-store",
        }).then((x) => x.json()),
      ]);
      setRate(r as Rate);
      const o = (s as { usdToNgnOverride?: number | null }).usdToNgnOverride;
      setOverride(o ? String(o) : "");
    } catch {
      setMsg({ ok: false, text: "Couldn't load the exchange rate." });
    }
  }, [headers]);

  useEffect(() => {
    if (auth?.token) load();
  }, [auth?.token, load]);

  const save = async (value: number | null) => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/payments/settings", {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ usdToNgnOverride: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          Array.isArray(data?.message)
            ? data.message.join(", ")
            : data?.message || "Could not save",
        );
      }
      setMsg({
        ok: true,
        text: value ? "Fixed rate saved" : "Using the live market rate",
      });
      await load();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const parsed = Number(override);
  const valid = override.trim() !== "" && parsed >= 1;

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Banknote className="h-6 w-6 text-[#D84315]" aria-hidden />
          <h2 className="text-xl font-bold text-gray-900">
            Course payments
          </h2>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          Each course has a one-time USD price (set it in the course editor).
          Buyers pay in naira at this exchange rate.
        </p>
      </div>
      <div className="p-6 space-y-4">
        <p className="text-sm text-gray-800">
          Rate used today:{" "}
          {rate ? (
            <strong>
              $1 = {formatNgn(rate.usdToNgn)} (
              {rate.rateSource === "admin" ? "fixed by admin" : "live market rate"})
            </strong>
          ) : (
            <Loader2 className="inline h-4 w-4 animate-spin" aria-hidden />
          )}
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm text-gray-700">
            Fixed rate (₦ per $1)
            <input
              type="number"
              min={1}
              step="0.01"
              inputMode="decimal"
              value={override}
              onChange={(e) => setOverride(e.target.value)}
              placeholder="Empty = live market rate"
              className="mt-1 block w-56 rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
            />
          </label>
          <button
            type="button"
            disabled={saving || !valid}
            onClick={() => save(Math.round(parsed * 100) / 100)}
            className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Save fixed rate
          </button>
          {rate?.rateSource === "admin" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => save(null)}
              className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Use live market rate
            </button>
          )}
        </div>
        {msg && (
          <p className={`text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>
            {msg.text}
          </p>
        )}
      </div>
    </div>
  );
}
