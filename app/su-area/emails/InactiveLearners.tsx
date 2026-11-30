"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { timeAgo } from "../../../lib/admin-api";
import {
  fetchInactiveLearners,
  type InactiveLearner,
} from "../../../lib/marketing-api";

const BLOCKED: Record<NonNullable<InactiveLearner["blocked"]> | "ok", [string, string]> = {
  ok: ["Will get it", "bg-green-100 text-green-800"],
  reminders_off: ["Turned reminders off", "bg-gray-100 text-gray-700"],
  unverified: ["Email not verified", "bg-amber-100 text-amber-800"],
  suspended: ["Account suspended", "bg-red-100 text-red-700"],
};

/**
 * Who has gone quiet in a course. Reminders are service emails, so everyone
 * enrolled gets one unless their address isn't verified or they turned
 * reminders off.
 */
export default function InactiveLearners({
  token,
  courseId,
  days,
}: {
  token: string | null | undefined;
  courseId: string;
  days: number;
}) {
  const [items, setItems] = useState<InactiveLearner[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let live = true;
    setItems(null);
    setError(null);
    fetchInactiveLearners(token, courseId, days)
      .then((r) => live && setItems(r.items))
      .catch((e) => live && setError((e as Error).message));
    return () => {
      live = false;
    };
  }, [token, courseId, days]);

  if (error) {
    return <p role="alert" className="text-sm text-red-700">Couldn&apos;t load the learners: {error}</p>;
  }
  if (!items) {
    return (
      <p className="text-sm text-gray-600">
        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
        Finding inactive learners…
      </p>
    );
  }
  if (!items.length) {
    return (
      <p className="text-sm text-gray-700">
        Nobody in this course has been inactive for {days} day{days === 1 ? "" : "s"}.
      </p>
    );
  }

  const reached = items.filter((i) => i.reachable).length;

  return (
    <details className="rounded border border-gray-200 bg-white">
      <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-gray-900">
        {items.length} inactive learner{items.length === 1 ? "" : "s"} · {reached} will get the reminder
      </summary>
      <div className="border-t border-gray-200 p-3">
        <div className="max-h-80 overflow-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="sticky top-0 bg-white text-gray-600">
              <tr>
                <th className="py-1.5 pr-3 font-medium">Learner</th>
                <th className="py-1.5 pr-3 font-medium">Last active</th>
                <th className="py-1.5 pr-3 text-right font-medium">Progress</th>
                <th className="py-1.5 font-medium">Reminder</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.userId} className="border-t border-gray-100">
                  <td className="py-1.5 pr-3">
                    <p className="text-gray-900">{l.name || "—"}</p>
                    <p className="text-xs text-gray-600">{l.email ?? "No email"}</p>
                  </td>
                  <td className="py-1.5 pr-3 whitespace-nowrap text-gray-700">
                    {l.lastActive ? timeAgo(l.lastActive) : "Never started"}
                  </td>
                  <td className="py-1.5 pr-3 text-right tabular-nums text-gray-700">
                    {l.progress}%
                  </td>
                  <td className="py-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${BLOCKED[l.blocked ?? "ok"][1]}`}>
                      {BLOCKED[l.blocked ?? "ok"][0]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
