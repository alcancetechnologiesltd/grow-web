"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Plus, TicketPercent } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import { createCoupon, dateTime, fetchCoupons, fetchRedemptions, updateCoupon, type Coupon } from "../../../lib/ops-api";
import { Card, Loading, Notice, PageTitle, Pill, btn, btnPrimary, field } from "../ui";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://grow.alcance.ng").replace(/\/$/, "");
const empty = { code: "", description: "", kind: "PERCENT" as const, value: 20, courseIds: [] as string[], maxRedemptions: "", perUserLimit: 1, expiresAt: "" };

const statusOf = (c: Coupon): [string, "good" | "warn" | "bad" | "muted"] => {
  const now = Date.now();
  if (!c.active) return ["Off", "muted"];
  if (c.expiresAt && new Date(c.expiresAt).getTime() <= now) return ["Expired", "bad"];
  if (c.startsAt && new Date(c.startsAt).getTime() > now) return ["Scheduled", "warn"];
  if (c.maxRedemptions != null && c.redemptions >= c.maxRedemptions) return ["Used up", "bad"];
  return ["Active", "good"];
};

/** Discount codes for course purchases. */
export default function CouponsPage() {
  const auth = useAuth();
  const token = auth?.token;
  const [items, setItems] = useState<Coupon[] | null>(null);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [form, setForm] = useState({ ...empty });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [usesOf, setUsesOf] = useState<string | null>(null);
  const [uses, setUses] = useState<any[] | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setItems((await fetchCoupons(token)).items);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    fetch("/api/courses?skip=0&take=100")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setCourses((d.items ?? []).map((c: any) => ({ id: c.id, title: c.title }))))
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!usesOf || !token) return;
    setUses(null);
    fetchRedemptions(token, usesOf).then((r) => setUses(r.items)).catch(() => setUses([]));
  }, [usesOf, token]);

  const courseName = (id: string) => courses.find((c) => c.id === id)?.title ?? "a course";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const c = await createCoupon(token, {
        code: form.code,
        description: form.description || null,
        kind: form.kind,
        value: Number(form.value),
        courseIds: form.courseIds,
        maxRedemptions: form.maxRedemptions ? Number(form.maxRedemptions) : null,
        perUserLimit: Number(form.perUserLimit) || 1,
        expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59+01:00`).toISOString() : null,
      });
      setNotice(`Coupon ${c.code} created. Share the code, or the link that applies it.`);
      setForm({ ...empty });
      setCreating(false);
      await load();
    } catch (x) {
      setError((x as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <PageTitle
        icon={TicketPercent}
        title="Coupons"
        subtitle="Discount codes learners type at checkout. A use counts only when they pay."
        action={!creating && <button className={btnPrimary} onClick={() => setCreating(true)}><Plus className="h-4 w-4" aria-hidden /> New coupon</button>}
      />
      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      {creating && (
        <Card title="New coupon">
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Code</span>
              <input required className={`${field} mt-1 w-full uppercase`} value={form.code} maxLength={30} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/\s/g, "") })} placeholder="LAUNCH20" />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Note (only admins see it)</span>
              <input className={`${field} mt-1 w-full`} value={form.description} maxLength={200} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Launch week, Instagram followers" />
            </label>
            <div className="flex gap-2 text-sm">
              <label className="block flex-1">
                <span className="font-medium text-gray-900">Discount</span>
                <input required type="number" min={0.01} max={form.kind === "PERCENT" ? 100 : undefined} step="0.01" className={`${field} mt-1 w-full`} value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
              </label>
              <label className="block">
                <span className="font-medium text-gray-900">&nbsp;</span>
                <select className={`${field} mt-1 block`} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as any })}>
                  <option value="PERCENT">% off</option>
                  <option value="FIXED_USD">$ off</option>
                </select>
              </label>
            </div>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Courses</span>
              <select multiple className={`${field} mt-1 h-24 w-full`} value={form.courseIds} onChange={(e) => setForm({ ...form, courseIds: [...e.target.selectedOptions].map((o) => o.value) })}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              <span className="text-xs text-gray-500">None selected = every course. Ctrl/Cmd-click to pick several.</span>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Total uses allowed</span>
              <input type="number" min={1} className={`${field} mt-1 w-full`} value={form.maxRedemptions} onChange={(e) => setForm({ ...form, maxRedemptions: e.target.value })} placeholder="No limit" />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-900">Last day (optional)</span>
              <input type="date" className={`${field} mt-1 w-full`} value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
              <span className="text-xs text-gray-500">Works until 23:59 Lagos time. Each person can use a code once.</span>
            </label>
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className={btnPrimary}>Create coupon</button>
              <button type="button" className={btn} onClick={() => setCreating(false)}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        {!items ? (
          <Loading />
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-gray-600">No coupons yet.</p>
        ) : (
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-gray-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Code</th>
                <th className="py-2 pr-4 font-medium">Discount</th>
                <th className="py-2 pr-4 font-medium">For</th>
                <th className="py-2 pr-4 text-right font-medium">Used</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => {
                const [label, tone] = statusOf(c);
                return (
                  <tr key={c.id} className="border-t border-gray-100 align-top">
                    <td className="py-3 pr-4">
                      <span className="font-mono font-semibold text-gray-900">{c.code}</span>
                      {c.description && <p className="text-xs text-gray-500">{c.description}</p>}
                    </td>
                    <td className="py-3 pr-4">{c.kind === "PERCENT" ? `${c.value}% off` : `$${c.value} off`}</td>
                    <td className="py-3 pr-4 text-gray-700">
                      {c.courseIds.length ? c.courseIds.map(courseName).join(", ") : "Every course"}
                      <p className="text-xs text-gray-500">{c.expiresAt ? `Until ${dateTime(c.expiresAt)}` : "No end date"}</p>
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">
                      <button className="hover:text-[#D84315] hover:underline" onClick={() => setUsesOf(usesOf === c.id ? null : c.id)}>
                        {c.redemptions}{c.maxRedemptions != null ? ` / ${c.maxRedemptions}` : ""}
                      </button>
                      <p className="text-xs text-gray-500">${c.discountGivenUsd} given</p>
                    </td>
                    <td className="py-3 pr-4"><Pill tone={tone}>{label}</Pill></td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          className={btn}
                          title="Copy a link that opens the catalogue; the code applies at checkout"
                          onClick={() => {
                            const course = c.courseIds.length === 1 ? `&courseId=${c.courseIds[0]}` : "";
                            const url = course ? `${SITE}/courses/checkout?code=${c.code}${course}` : `${SITE}/courses`;
                            navigator.clipboard?.writeText(course ? url : `${c.code}`);
                            setNotice(course ? `Checkout link with ${c.code} copied.` : `${c.code} copied. Learners type it at checkout.`);
                          }}
                        >
                          <Copy className="h-4 w-4" aria-hidden /> Copy
                        </button>
                        <button className={btn} onClick={async () => {
                          try {
                            await updateCoupon(token, c.id, { active: !c.active });
                            await load();
                          } catch (x) {
                            setError((x as Error).message);
                          }
                        }}>
                          {c.active ? "Turn off" : "Turn on"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {usesOf && (
        <Card title={`Uses of ${items?.find((c) => c.id === usesOf)?.code ?? ""}`}>
          {!uses ? (
            <Loading />
          ) : uses.length === 0 ? (
            <p className="text-sm text-gray-600">Not used yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {uses.map((u) => (
                <li key={u.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    <Link href={`/su-area/users/${u.user.id}`} className="font-medium hover:text-[#D84315] hover:underline">{u.user.name || u.user.email}</Link> · {u.course}
                  </span>
                  <span className="text-gray-600">saved ${u.discountUsd} · {timeAgo(u.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
