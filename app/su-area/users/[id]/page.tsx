"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, UserRound } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { timeAgo } from "../../../../lib/admin-api";
import {
  dateTime,
  deleteUserAccount,
  fetchUserDetail,
  grantCourse,
  issueCertificate,
  naira,
  revokeCourse,
  userAction,
  type UserAction,
  type UserDetail,
} from "../../../../lib/ops-api";
import { Card, Loading, Notice, PageTitle, Pill, btn, btnDanger, btnPrimary, field, paymentTone } from "../../ui";

const ROLE_LABEL: Record<string, string> = {
  USER: "Learner",
  TUTOR: "Tutor",
  STAFF: "Staff",
  ADMIN: "Admin",
  SUPERADMIN: "Super admin",
};

/** One person: what they have, what happened, and the fixes support needs. */
export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const auth = useAuth();
  const signedIn = auth?.signedIn;
  const [user, setUser] = useState<UserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [grantId, setGrantId] = useState("");
  const [grantNote, setGrantNote] = useState("");

  const load = useCallback(async () => {
    if (!signedIn) return;
    try {
      setUser(await fetchUserDetail(id));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [signedIn, id]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    fetch("/api/courses?skip=0&take=100")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setCourses((d.items ?? []).map((c: any) => ({ id: c.id, title: c.title }))))
      .catch(() => undefined);
  }, []);

  const run = async (key: string, fn: () => Promise<unknown>, message: string | ((result: unknown) => string)) => {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      const result = await fn();
      setNotice(typeof message === "string" ? message : message(result));
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!user) {
    return error ? <Notice kind="error" onRetry={load}>{error}</Notice> : <Loading label="Loading account…" />;
  }

  const who = user.name || user.auth?.email || "this person";
  const granted = (text: string) => (result: unknown) => {
    const { emailed } = (result ?? {}) as { emailed?: boolean | null };
    if (emailed === true) return `${text} We've emailed them.`;
    if (emailed === false) return `${text} The email to them didn't send, so please let them know yourself.`;
    return text;
  };
  const act = (action: UserAction, message: string, confirmText?: string, askReason?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    let reason: string | undefined;
    if (askReason) {
      const r = window.prompt(askReason);
      if (r === null) return;
      reason = r;
    }
    run(action, () => userAction(user.id, action, reason), message);
  };
  const owned = new Set(user.enrolments.filter((e) => e.active).map((e) => e.courseId));
  const locked = !!user.auth?.lockedUntil && new Date(user.auth.lockedUntil) > new Date();

  return (
    <div className="space-y-6">
      <Link href="/su-area/users" className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All users
      </Link>
      <PageTitle
        icon={UserRound}
        title={user.name || user.auth?.email || "Unnamed account"}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            {user.auth?.email}
            <Pill tone="muted">{ROLE_LABEL[user.role] ?? user.role}</Pill>
            {user.deletedAt && <Pill tone="bad">Deleted</Pill>}
            {user.suspendedAt && <Pill tone="bad">Suspended</Pill>}
            {user.auth && !user.auth.emailVerified && <Pill tone="warn">Email not verified</Pill>}
            {locked && <Pill tone="warn">Sign-in locked</Pill>}
          </span>
        }
      />

      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {user.suspendedAt && (
        <Notice kind="error">
          Suspended {dateTime(user.suspendedAt)}{user.suspendedReason ? `: ${user.suspendedReason}` : ""}. They can't sign in.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Account" className="lg:col-span-1">
          <dl className="space-y-2 text-sm">
            {[
              ["Joined", dateTime(user.createdAt)],
              ["Signs in with", user.auth?.provider === "google" ? "Google" : "Email and password"],
              ["Last sign-in", user.auth?.lastLogin ? `${timeAgo(user.auth.lastLogin)}${user.auth.lastLoginIp ? ` · ${user.auth.lastLoginIp}` : ""}` : "Never"],
              ["Failed sign-ins", String(user.auth?.failedLoginAttempts ?? 0)],
              ["Phone", user.phone || "–"],
              ["Course news", user.email?.status === "SUBSCRIBED" ? "Subscribed" : user.email?.status === "UNSUBSCRIBED" ? "Unsubscribed" : "Not subscribed"],
              ["Submissions", `${user.counts.submissions} projects · ${user.counts.quizAttempts} quiz attempts`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-gray-500">{k}</dt>
                <dd className="text-right text-gray-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title="Support actions" className="lg:col-span-2">
          {user.deletedAt ? (
            <p className="text-sm text-gray-600">This account was deleted on {dateTime(user.deletedAt)}.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {user.auth && !user.auth.emailVerified && (
                  <>
                    <button className={btn} disabled={!!busy} onClick={() => act("resend-verification", `Verification code sent to ${user.auth?.email}.`)}>
                      Resend verification code
                    </button>
                    <button className={btn} disabled={!!busy} onClick={() => act("verify-email", "Email marked as verified.", `Mark ${user.auth?.email} as verified without a code? Only do this if you've confirmed the address is theirs.`)}>
                      Mark email verified
                    </button>
                  </>
                )}
                {user.auth?.provider !== "google" && (
                  <button className={btn} disabled={!!busy} onClick={() => act("password-reset", `Password reset code sent to ${user.auth?.email}.`)}>
                    Send password reset
                  </button>
                )}
                {locked && (
                  <button className={btn} disabled={!!busy} onClick={() => act("unlock", "Sign-in unlocked.")}>
                    Unlock sign-in
                  </button>
                )}
                <button className={btn} disabled={!!busy} onClick={() => act("sign-out", `${who} is signed out on every device.`, `Sign ${who} out on every device?`)}>
                  Sign out everywhere
                </button>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                {user.suspendedAt ? (
                  <button className={btn} disabled={!!busy} onClick={() => act("unsuspend", "Suspension lifted.", `Let ${who} sign in again?`)}>
                    Lift suspension
                  </button>
                ) : (
                  <button className={btnDanger} disabled={!!busy} onClick={() => act("suspend", `${who} is suspended.`, undefined, `Suspend ${who}? They'll be signed out and can't sign in until you lift it.\n\nReason (kept in the audit log):`)}>
                    Suspend account
                  </button>
                )}
                <button
                  className={btnDanger}
                  disabled={!!busy}
                  onClick={() => {
                    const typed = window.prompt(`Delete ${who}'s account? Their email and name are removed, they lose access to every course, and their email-list record is erased. This can't be undone.\n\nType DELETE to confirm.`);
                    if (typed !== "DELETE") return;
                    run("delete", async () => {
                      await deleteUserAccount(user.id);
                      router.push("/su-area/users");
                    }, "Account deleted.");
                  }}
                >
                  Delete account
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card title={`Courses (${owned.size})`}>
        {user.enrolments.length === 0 ? (
          <p className="text-sm text-gray-600">No courses yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-gray-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Course</th>
                  <th className="py-2 pr-4 font-medium">How</th>
                  <th className="py-2 pr-4 font-medium">Progress</th>
                  <th className="py-2 pr-4 font-medium">Last active</th>
                  <th className="py-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {user.enrolments.map((e) => (
                  <tr key={e.courseId} className="border-t border-gray-100">
                    <td className="py-3 pr-4">
                      <span className="font-medium text-gray-900">{e.title}</span>
                      {!e.active && <span className="ml-2"><Pill tone="bad">Access removed</Pill></span>}
                    </td>
                    <td className="py-3 pr-4 text-gray-700">
                      {e.via === "purchase" ? "Bought" : e.via === "admin-grant" ? "Given by admin" : e.via === "free" ? "Free course" : e.via ?? "–"}
                      <span className="block text-xs text-gray-500">{dateTime(e.enrolledAt)}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full bg-[#D84315]" style={{ width: `${Math.min(100, Math.round(e.progress))}%` }} />
                        </div>
                        <span className="tabular-nums text-gray-700">{Math.round(e.progress)}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{e.lastAccessed ? timeAgo(e.lastAccessed) : "–"}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                      {e.active && !user.certificates.some((c) => c.courseId === e.courseId && c.status !== "REVOKED") && (
                        <button
                          className={btn}
                          disabled={!!busy}
                          onClick={() => {
                            if (!window.confirm(`Issue a certificate for ${e.title} to ${who}? They get an email with it.${e.progress < 100 ? `\n\nThey have only done ${Math.round(e.progress)}% of the course.` : ""}`)) return;
                            run(`cert-${e.courseId}`, () => issueCertificate(user.id, e.courseId), `Certificate issued for ${e.title}.`);
                          }}
                        >
                          Issue certificate
                        </button>
                      )}
                      {e.active ? (
                        <button
                          className={btnDanger}
                          disabled={!!busy}
                          onClick={() => {
                            const reason = window.prompt(`Remove ${who}'s access to ${e.title}? Their progress is kept if you give it back.\n\nReason:`);
                            if (reason === null) return;
                            run(`revoke-${e.courseId}`, () => revokeCourse(user.id, e.courseId, reason), `Access to ${e.title} removed.`);
                          }}
                        >
                          Remove access
                        </button>
                      ) : (
                        <button className={btn} disabled={!!busy} onClick={() => run(`grant-${e.courseId}`, () => grantCourse(user.id, e.courseId, "Restored"), granted(`Access to ${e.title} restored.`))}>
                          Restore access
                        </button>
                      )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!user.deletedAt && (
          <form
            className="mt-5 flex flex-wrap items-end gap-3 border-t border-gray-100 pt-5"
            onSubmit={(ev) => {
              ev.preventDefault();
              const course = courses.find((c) => c.id === grantId);
              if (!course) return;
              if (!window.confirm(`Give ${who} ${course.title} without payment? They'll get an email about it.`)) return;
              run("grant", () => grantCourse(user.id, grantId, grantNote), granted(`${who} now has ${course.title}.`)).then(() => {
                setGrantId("");
                setGrantNote("");
              });
            }}
          >
            <label className="min-w-0 flex-1">
              <span className="text-sm font-medium text-gray-900">Give a course</span>
              <select className={`${field} mt-1 w-full`} value={grantId} onChange={(e) => setGrantId(e.target.value)}>
                <option value="">Choose a course</option>
                {courses.filter((c) => !owned.has(c.id)).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </label>
            <label className="min-w-0 flex-1">
              <span className="text-sm font-medium text-gray-900">Why (kept in the audit log)</span>
              <input className={`${field} mt-1 w-full`} value={grantNote} maxLength={300} onChange={(e) => setGrantNote(e.target.value)} placeholder="Scholarship, partner, support case…" />
            </label>
            <button type="submit" className={btnPrimary} disabled={!grantId || !!busy}>
              Give course
            </button>
          </form>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Payments">
          {user.payments.length === 0 ? (
            <p className="text-sm text-gray-600">No payments.</p>
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {user.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <Link href={`/su-area/payments?q=${encodeURIComponent(p.reference)}`} className="font-medium text-gray-900 hover:text-[#D84315] hover:underline">
                      {p.courseTitle ?? p.channel ?? "Payment"}
                    </Link>
                    <p className="text-xs text-gray-500">{dateTime(p.createdAt)} · {p.reference}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums">{naira(p.amount / 100)}</span>
                    <Pill tone={paymentTone(p.status)}>{p.status.toLowerCase()}</Pill>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Admin history">
          {user.history.length === 0 ? (
            <p className="text-sm text-gray-600">No admin actions on this account yet.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {user.history.map((h) => (
                <li key={h.id}>
                  <p className="text-gray-900">{h.summary}</p>
                  <p className="text-xs text-gray-500">{h.actorName ?? "System"} · {dateTime(h.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {user.certificates.length > 0 && (
        <Card title="Certificates">
          <ul className="space-y-2 text-sm">
            {user.certificates.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2">
                <a href={`/certificates/${encodeURIComponent(c.serial)}`} target="_blank" rel="noopener noreferrer" className="text-[#D84315] hover:underline">{c.courseTitle}</a>
                <span className="text-gray-600">{c.status.toLowerCase()} · {dateTime(c.issuedAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
