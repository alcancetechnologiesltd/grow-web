"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { dateTime, fetchAudit, type AuditEntry } from "../../../lib/ops-api";
import { Loading, Notice, PageTitle, btn, field } from "../ui";

const AREAS: [string, string][] = [
  ["", "Everything"],
  ["user.", "Accounts"],
  ["enrolment.", "Course access"],
  ["payment.", "Payments"],
  ["course.", "Courses"],
  ["campaign.", "Email campaigns"],
  ["subscriber.", "Email list"],
  ["review.", "Project reviews"],
  ["certificate.", "Certificates"],
  ["coupon.", "Coupons"],
  ["site.", "Site settings"],
];

const targetHref = (e: AuditEntry) =>
  e.targetType === "user" && e.targetId
    ? `/su-area/users/${e.targetId}`
    : e.targetType === "payment" && e.targetId
      ? `/su-area/payments?q=${encodeURIComponent(e.targetId)}`
      : e.targetType === "campaign" && e.targetId
        ? `/su-area/emails/${e.targetId}`
        : e.targetType === "course" && e.targetId
          ? `/su-area/courses/${e.targetId}`
          : null;

/** Who did what in the admin areas, newest first. */
export default function AuditPage() {
  const auth = useAuth();
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: AuditEntry[]; total: number; limit: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    setError(null);
    try {
      setData(await fetchAudit(auth.token, { action, page, limit: 50 }));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [auth?.token, action, page]);
  useEffect(() => {
    load();
  }, [load]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      <PageTitle icon={History} title="Audit log" subtitle="Every admin action: role changes, course access, refunds, prices, campaigns." />
      <label>
        <span className="sr-only">Filter by area</span>
        <select
          className={field}
          value={action}
          onChange={(e) => {
            setPage(1);
            setAction(e.target.value);
          }}
        >
          {AREAS.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </label>
      {error && <Notice kind="error" onRetry={load}>{error}</Notice>}
      <div className="rounded-lg bg-white p-4 shadow">
        {!data ? (
          <Loading />
        ) : data.items.length === 0 ? (
          <p className="py-8 text-center text-gray-600">Nothing recorded yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {data.items.map((e) => {
              const href = targetHref(e);
              return (
                <li key={e.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="text-gray-900">
                      {href ? (
                        <Link href={href} className="hover:text-[#D84315] hover:underline">{e.summary}</Link>
                      ) : (
                        e.summary
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {e.actorName ?? "System"}
                      {e.ip ? ` · ${e.ip}` : ""} · <span className="font-mono">{e.action}</span>
                    </p>
                  </div>
                  <time className="shrink-0 text-xs text-gray-500" dateTime={e.createdAt}>{dateTime(e.createdAt)}</time>
                </li>
              );
            })}
          </ul>
        )}
        {data && data.total > data.limit && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button className={btn} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Newer</button>
              <button className={btn} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Older</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
