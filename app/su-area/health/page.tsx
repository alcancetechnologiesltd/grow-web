"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, CheckCircle2, AlertTriangle, XCircle, RefreshCw } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import {
  dateTime,
  fetchAlertSettings,
  fetchErrors,
  fetchHealth,
  resolveError,
  saveAlertSettings,
  sendDigestNow,
  type AlertSettings,
  type ErrorRow,
  type HealthReport,
} from "../../../lib/ops-api";
import { Card, Loading, Notice, PageTitle, btn, btnPrimary, field } from "../ui";

const API_PUBLIC = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");

const ICON = {
  ok: <CheckCircle2 className="h-5 w-5 text-green-600" aria-hidden />,
  warn: <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden />,
  down: <XCircle className="h-5 w-5 text-red-600" aria-hidden />,
};
const WORD = { ok: "Working", warn: "Needs a look", down: "Not working" };

const uptime = (s: number) =>
  s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${Math.round(s / 3600)} h` : `${Math.round(s / 86400)} days`;

/** Is everything working? Checks, server errors, and who gets alerts. */
export default function HealthPage() {
  const auth = useAuth();
  const token = auth?.token;
  const [report, setReport] = useState<HealthReport | null>(null);
  const [errors, setErrors] = useState<ErrorRow[] | null>(null);
  const [showResolved, setShowResolved] = useState(false);
  const [alerts, setAlerts] = useState<AlertSettings | null>(null);
  const [recipients, setRecipients] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [h, e] = await Promise.all([fetchHealth(token), fetchErrors(token, { days: 7, includeResolved: showResolved })]);
      setReport(h);
      setErrors(e.items);
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setLoading(false);
    }
  }, [token, showResolved]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (!token) return;
    fetchAlertSettings(token)
      .then((a) => {
        setAlerts(a);
        setRecipients(a.recipients.join("\n"));
      })
      .catch(() => undefined);
  }, [token]);

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(msg);
    } catch (x) {
      setError((x as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <PageTitle
        icon={Activity}
        title="System health"
        subtitle={report ? `Checked ${timeAgo(report.checkedAt)}` : "Checking everything Grow depends on…"}
        action={
          <button className={btn} onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden /> Check again
          </button>
        }
      />
      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error" onRetry={load}>{error}</Notice>}

      {!report ? (
        <Loading label="Running checks…" />
      ) : (
        <>
          <div
            className={`flex items-center gap-3 rounded-lg p-4 ${
              report.status === "ok" ? "bg-green-50 text-green-900" : report.status === "warn" ? "bg-amber-50 text-amber-900" : "bg-red-50 text-red-900"
            }`}
            role="status"
          >
            {ICON[report.status]}
            <p className="font-medium">
              {report.status === "ok" ? "Everything is working." : report.status === "warn" ? "Working, but something needs a look." : "Something is not working."}
            </p>
          </div>

          <Card title="Checks">
            <ul className="divide-y divide-gray-100">
              {report.checks.map((c) => (
                <li key={c.key} className="flex items-start gap-3 py-3">
                  <span className="mt-0.5">{ICON[c.status]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900">
                      {c.label} <span className="ml-1 text-sm font-normal text-gray-500">· {WORD[c.status]}</span>
                    </p>
                    <p className="break-words text-sm text-gray-600">{c.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Server">
              <dl className="space-y-2 text-sm">
                {[
                  ["Version", report.server.commit ? `${report.server.commit}${report.server.builtAt ? ` · built ${dateTime(report.server.builtAt)}` : ""}` : "Unknown (set on next deploy)"],
                  ["Running for", uptime(report.server.uptimeSeconds)],
                  ["Memory", `${report.server.memoryMb} MB (${report.server.heapMb} MB in use)`],
                  ["Node.js", report.server.node],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-gray-500">{k}</dt>
                    <dd className="text-right text-gray-900">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-gray-500">
                For an uptime monitor (e.g. UptimeRobot), check <code className="break-all">{API_PUBLIC}/api/v1/health</code>. It answers 200 when the API and database work, 503 when not.
              </p>
            </Card>

            <Card title="Alerts and daily digest">
              {!alerts ? (
                <Loading />
              ) : (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(async () => {
                      const r = await saveAlertSettings(token, {
                        recipients: recipients.split(/[\s,;]+/).filter(Boolean),
                        digest: alerts.digest,
                        instant: alerts.instant,
                      });
                      setAlerts(r);
                    }, "Alert settings saved.");
                  }}
                >
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" className="mt-1 accent-[#D84315]" checked={alerts.instant} onChange={(e) => setAlerts({ ...alerts, instant: e.target.checked })} />
                    <span>
                      <span className="font-medium text-gray-900">Alert me straight away</span>
                      <span className="block text-gray-600">New server errors, payments that didn't match the price, a failing campaign, or the payment provider or website down. Checked every 10 minutes.</span>
                    </span>
                  </label>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" className="mt-1 accent-[#D84315]" checked={alerts.digest} onChange={(e) => setAlerts({ ...alerts, digest: e.target.checked })} />
                    <span>
                      <span className="font-medium text-gray-900">Morning digest at 7:00</span>
                      <span className="block text-gray-600">Yesterday's sales, sign-ups and learning, and anything that needs attention.</span>
                    </span>
                  </label>
                  <label className="block text-sm">
                    <span className="font-medium text-gray-900">Send to</span>
                    <span className="block text-gray-600">One email per line. Leave empty to send to every super admin ({alerts.effectiveRecipients.join(", ") || "none yet"}).</span>
                    <textarea className={`${field} mt-1 min-h-20 w-full`} value={recipients} onChange={(e) => setRecipients(e.target.value)} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className={btnPrimary}>Save</button>
                    <button
                      type="button"
                      className={btn}
                      onClick={() => run(async () => {
                        const r = await sendDigestNow(token);
                        setNotice(`Digest sent to ${r.sentTo.join(", ")}.`);
                      }, "Digest sent.")}
                    >
                      Send today's digest now
                    </button>
                  </div>
                </form>
              )}
            </Card>
          </div>

          <Card
            title="Server errors, last 7 days"
            action={
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" className="accent-[#D84315]" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} />
                Show fixed
              </label>
            }
          >
            {!errors ? (
              <Loading />
            ) : errors.length === 0 ? (
              <p className="text-sm text-gray-600">No server errors. 👍</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {errors.map((e) => (
                  <li key={e.id} className="py-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
                        <p className="font-mono text-sm text-gray-900">
                          {e.status} {e.method} {e.route}
                        </p>
                        <p className="break-words text-sm text-gray-700">{e.message}</p>
                        <p className="text-xs text-gray-500">
                          {e.count}× · last {timeAgo(e.lastSeen)} · first {dateTime(e.firstSeen)}
                          {e.resolvedAt ? ` · marked fixed ${timeAgo(e.resolvedAt)}` : ""}
                        </p>
                      </button>
                      {!e.resolvedAt && (
                        <button className={btn} onClick={() => run(async () => { await resolveError(token, e.id); await load(); }, "Marked as fixed. It comes back here if it happens again.")}>
                          Mark fixed
                        </button>
                      )}
                    </div>
                    {open === e.id && (
                      <pre className="mt-2 max-h-72 overflow-auto rounded bg-gray-900 p-3 text-xs text-gray-100">
                        {e.stack ?? "No stack trace."}
                        {e.lastRequestId ? `\n\nRequest id: ${e.lastRequestId}` : ""}
                      </pre>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
