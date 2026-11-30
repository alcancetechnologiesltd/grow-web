"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, ExternalLink, Search } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { dateTime, fetchCertificates, reinstateCertificate, revokeCertificate, type CertificateRow } from "../../../lib/ops-api";
import { Loading, Notice, PageTitle, Pill, Stat, btn, btnDanger, field } from "../ui";

/**
 * Every certificate. Learners get one automatically at 100%; to issue one
 * by hand, open the person in User Management.
 */
export default function CertificatesAdminPage() {
  const auth = useAuth();
  const token = auth?.token;
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [data, setData] = useState<{ items: CertificateRow[]; total: number; counts: Record<string, number> } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      setData(await fetchCertificates(token, { search: query, status, limit: 100 }));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token, query, status]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const run = async (id: string, fn: () => Promise<unknown>, msg: string) => {
    setBusy(id);
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(msg);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageTitle icon={Award} title="Certificates" subtitle="Issued automatically when a learner finishes a course. Anyone can verify one by its number." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Valid" value={data ? (data.counts.ISSUED ?? 0) + (data.counts.VERIFIED ?? 0) : "–"} />
        <Stat label="Revoked" value={data?.counts.REVOKED ?? "–"} />
        <Stat label="To issue one by hand" value={<span className="text-base font-medium">Open the person</span>} note={<Link href="/su-area/users" className="text-[#D84315] hover:underline">User Management →</Link>} />
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
          <input className={`${field} w-full pl-9`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Number, name, email or course" />
        </label>
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All</option>
          <option value="ISSUED">Valid</option>
          <option value="REVOKED">Revoked</option>
        </select>
      </div>
      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error" onRetry={load}>{error}</Notice>}
      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        {!data ? (
          <Loading />
        ) : data.items.length === 0 ? (
          <p className="py-8 text-center text-gray-600">No certificates yet.</p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-gray-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Learner</th>
                <th className="py-2 pr-4 font-medium">Course</th>
                <th className="py-2 pr-4 font-medium">Number</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((c) => (
                <tr key={c.id} className="border-t border-gray-100 align-top">
                  <td className="py-3 pr-4">
                    <Link href={`/su-area/users/${c.user.id}`} className="font-medium text-gray-900 hover:text-[#D84315] hover:underline">{c.user.name || c.user.email}</Link>
                    <p className="text-xs text-gray-500">{dateTime(c.issuedAt)}</p>
                  </td>
                  <td className="py-3 pr-4 text-gray-700">{c.course}</td>
                  <td className="py-3 pr-4">
                    <a href={`/certificates/${encodeURIComponent(c.serial)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-[#D84315] hover:underline">
                      {c.serial.length > 20 ? `${c.serial.slice(0, 18)}…` : c.serial} <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  </td>
                  <td className="py-3 pr-4">
                    <Pill tone={c.status === "REVOKED" ? "bad" : "good"}>{c.status === "REVOKED" ? "Revoked" : "Valid"}</Pill>
                    {c.reason && <p className="mt-1 max-w-[14rem] text-xs text-gray-500">{c.reason}</p>}
                  </td>
                  <td className="py-3 text-right">
                    {c.status === "REVOKED" ? (
                      <button className={btn} disabled={busy === c.id} onClick={() => run(c.id, () => reinstateCertificate(token, c.id), "Certificate reinstated.")}>Reinstate</button>
                    ) : (
                      <button
                        className={btnDanger}
                        disabled={busy === c.id}
                        onClick={() => {
                          const reason = window.prompt(`Revoke ${c.serial}? Its page will say it is no longer valid.\n\nReason:`);
                          if (reason === null) return;
                          run(c.id, () => revokeCertificate(token, c.id, reason), "Certificate revoked.");
                        }}
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
