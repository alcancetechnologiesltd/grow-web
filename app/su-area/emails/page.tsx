"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  BellRing,
  Download,
  Loader2,
  Mail,
  Plus,
  Search,
  UserMinus,
  UserPlus,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import {
  AUDIENCE_LABEL,
  addAllAccounts,
  adminUnsubscribe,
  createCampaign,
  deleteSubscriber,
  downloadSubscribersCsv,
  fetchCampaigns,
  fetchEmailOverview,
  fetchSubscribers,
  inviteSubscriber,
  type Campaign,
  type EmailOverview,
  type Subscriber,
  type SubscriberPage,
} from "../../../lib/marketing-api";
import { CampaignBadge, SubscriberBadge } from "./badges";
import AutoReminders from "./AutoReminders";

const PAGE_SIZE = 25;

const SOURCE_LABEL: Record<string, string> = {
  signup: "Sign-up form",
  settings: "Account settings",
  footer: "Website footer",
  admin: "Invited by admin",
  "unsubscribe-page": "Resubscribed",
};

/** Marketing email: who is subscribed, and the campaigns sent to them. */
export default function EmailsPage() {
  return (
    <Suspense>
      <Emails />
    </Suspense>
  );
}

function Emails() {
  const auth = useAuth();
  const router = useRouter();
  const tabParam = useSearchParams()?.get("tab");
  const tab =
    tabParam === "subscribers" || tabParam === "reminders" ? tabParam : "campaigns";
  const [overview, setOverview] = useState<EmailOverview | null>(null);

  const loadOverview = useCallback(() => {
    if (!auth?.token) return;
    fetchEmailOverview(auth.token).then(setOverview).catch(() => undefined);
  }, [auth?.token]);
  useEffect(loadOverview, [loadOverview]);

  const tabClass = (active: boolean) =>
    `border-b-2 px-1 pb-3 text-sm font-medium ${
      active
        ? "border-[#BF360C] text-[#BF360C]"
        : "border-transparent text-gray-600 hover:text-gray-900"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Mail className="h-6 w-6 text-gray-700" aria-hidden />
        <div>
          <h1 className="text-xl font-bold">Email</h1>
          <p className="text-sm text-gray-600">
            Course news and offers to people who opted in, and reminders to enrolled learners.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Subscribed" value={overview?.subscribed} note={overview ? `+${overview.joinedLast30Days} in 30 days` : undefined} />
        <Stat label="Awaiting confirmation" value={overview?.pending} note="Footer and invited sign-ups" />
        <Stat label="Unsubscribed" value={overview?.unsubscribed} note={overview ? `${overview.leftLast30Days} in 30 days` : undefined} />
        <Stat
          label="Sent in last 24 hours"
          value={overview?.sentLastDay}
          note={overview ? `Daily limit ${overview.limits.perDay.toLocaleString()}` : undefined}
        />
      </div>

      <div className="flex gap-6 border-b border-gray-200" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "campaigns"}
          className={tabClass(tab === "campaigns")}
          onClick={() => router.replace("/su-area/emails")}
        >
          Campaigns
        </button>
        <button
          role="tab"
          aria-selected={tab === "subscribers"}
          className={tabClass(tab === "subscribers")}
          onClick={() => router.replace("/su-area/emails?tab=subscribers")}
        >
          Subscribers
        </button>
        <button
          role="tab"
          aria-selected={tab === "reminders"}
          className={tabClass(tab === "reminders")}
          onClick={() => router.replace("/su-area/emails?tab=reminders")}
        >
          Automatic reminders
        </button>
      </div>

      {tab === "campaigns" ? (
        <Campaigns token={auth?.token} />
      ) : tab === "reminders" ? (
        <AutoReminders token={auth?.token} />
      ) : (
        <Subscribers token={auth?.token} onChange={loadOverview} />
      )}
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value?: number; note?: string }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">
        {value === undefined ? "–" : value.toLocaleString()}
      </p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}

function Campaigns({ token }: { token?: string | null }) {
  const router = useRouter();
  const [items, setItems] = useState<Campaign[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchCampaigns(token)
      .then((r) => setItems(r.items))
      .catch((e) => setError((e as Error).message));
  }, [token]);

  const today = () =>
    new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const create = async (kind: "blank" | "reminder" = "blank") => {
    setCreating(true);
    try {
      const c = await createCampaign(
        token,
        kind === "reminder"
          ? {
              name: `Inactive learner reminder ${today()}`,
              subject: "Pick up where you left off",
              body:
                "Hi {{first_name}},\n\n" +
                "We noticed you haven't been back to your course for a few days. A short lesson today is enough to keep your momentum going.\n\n" +
                "Your progress is saved, so you can continue exactly where you stopped.\n\n" +
                "If something is getting in the way, just reply to this email and we'll help.",
              ctaLabel: "Continue learning",
              ctaUrl: "https://lms.alcance.ng",
              audience: "COURSE_INACTIVE",
              audienceInactiveDays: 3,
            }
          : {
              name: `Campaign ${today()}`,
              body: "Hi {{first_name}},\n\n",
              ctaLabel: "Browse courses",
              ctaUrl: "https://grow.alcance.ng/courses",
            },
      );
      router.push(`/su-area/emails/${c.id}`);
    } catch (e) {
      setError((e as Error).message);
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => create("reminder")}
          disabled={creating}
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-60"
        >
          <BellRing className="h-4 w-4" aria-hidden />
          Remind inactive learners
        </button>
        <button
          type="button"
          onClick={() => create()}
          disabled={creating}
          className="inline-flex items-center gap-2 rounded bg-[#BF360C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A62F0A] disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
          New campaign
        </button>
      </div>
      {error && (
        <div role="alert" className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-gray-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Campaign</th>
              <th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 pr-4 font-medium">Audience</th>
              <th className="py-2 pr-4 text-right font-medium">Sent</th>
              <th className="py-2 font-medium">Updated</th>
            </tr>
          </thead>
          <tbody>
            {!items ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-600">
                  {error ? "Couldn't load campaigns." : (
                    <>
                      <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
                      Loading campaigns…
                    </>
                  )}
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-gray-600">
                  No campaigns yet. Write one with “New campaign”.
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id} className="border-t border-gray-100">
                  <td className="py-3 pr-4">
                    <Link href={`/su-area/emails/${c.id}`} className="font-medium text-gray-900 hover:text-[#D84315] hover:underline">
                      {c.name}
                    </Link>
                    <p className="max-w-xs truncate text-xs text-gray-500">{c.subject || "No subject yet"}</p>
                  </td>
                  <td className="py-3 pr-4"><CampaignBadge status={c.status} /></td>
                  <td className="py-3 pr-4 text-gray-700">{AUDIENCE_LABEL[c.audience]}</td>
                  <td className="py-3 pr-4 text-right tabular-nums text-gray-700">
                    {c.status === "DRAFT" ? "–" : `${c.sentCount.toLocaleString()} / ${c.recipientCount.toLocaleString()}`}
                  </td>
                  <td className="py-3 text-gray-600">{timeAgo(c.finishedAt ?? c.updatedAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Subscribers({ token, onChange }: { token?: string | null; onChange: () => void }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("SUBSCRIBED");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SubscriberPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [invite, setInvite] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setData(await fetchSubscribers(token, { search: query, status, page, limit: PAGE_SIZE }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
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

  const run = async (key: string, fn: () => Promise<unknown>, message: string) => {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      await fn();
      if (message) setNotice(message);
      await load();
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">Search by name or email</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="w-full rounded border border-gray-300 py-2 pl-9 pr-3 text-sm"
          />
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="SUBSCRIBED">Subscribed</option>
            <option value="PENDING">Awaiting confirmation</option>
            <option value="UNSUBSCRIBED">Unsubscribed</option>
            <option value="">Everyone</option>
          </select>
        </label>
        <button
          type="button"
          disabled={busy === "accounts"}
          onClick={() => {
            if (!window.confirm("Add every Grow account that isn't on the list yet? Each verified person gets a short email saying they'll now receive course news, with an unsubscribe link. People who unsubscribed before are never added back.")) return;
            run(
              "accounts",
              async () => {
                const r = await addAllAccounts(token);
                setNotice(`Added ${r.added} account${r.added === 1 ? "" : "s"} and emailed ${r.notified} of them.${r.skipped ? ` ${r.skipped} already had a choice on record and were left alone.` : ""}`);
              },
              "",
            );
          }}
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <UserPlus className="h-4 w-4" aria-hidden />
          Add every account
        </button>
        <button
          type="button"
          onClick={() =>
            downloadSubscribersCsv(token, { search: query, status }).catch((e) =>
              setError((e as Error).message),
            )
          }
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <Download className="h-4 w-4" aria-hidden />
          Export CSV
        </button>
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow"
        onSubmit={(e) => {
          e.preventDefault();
          const email = invite.trim();
          if (!email) return;
          run(
            "invite",
            () => inviteSubscriber(token, email),
            `Confirmation email sent to ${email}. They'll be added once they click the link.`,
          ).then(() => setInvite(""));
        }}
      >
        <label className="min-w-0 flex-1 sm:max-w-sm">
          <span className="text-sm font-medium text-gray-900">Invite someone</span>
          <input
            type="email"
            value={invite}
            onChange={(e) => setInvite(e.target.value)}
            placeholder="name@example.com"
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={busy === "invite" || !invite.trim()}
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" aria-hidden />
          Send invitation
        </button>
        <p className="w-full text-xs text-gray-500">
          Only invite people who asked to hear from Grow. They get a
          confirmation email and are added only if they confirm.
        </p>
      </form>

      {notice && <div className="rounded border border-green-100 bg-green-50 p-3 text-sm text-green-800">{notice}</div>}
      {error && <div role="alert" className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-gray-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Subscriber</th>
              <th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 pr-4 font-medium">Source</th>
              <th className="py-2 pr-4 text-right font-medium">Courses</th>
              <th className="py-2 pr-4 font-medium">Changed</th>
              <th className="py-2 font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-gray-600">
                  <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
                  Loading subscribers…
                </td>
              </tr>
            ) : data && data.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-600">
                  Nobody here yet.
                </td>
              </tr>
            ) : (
              data?.items.map((s: Subscriber) => (
                <tr key={s.id} className="border-t border-gray-100 align-top">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-gray-900">{s.email}</p>
                    <p className="text-xs text-gray-500">
                      {s.name ?? (s.hasAccount ? "Account" : "No account")}
                      {s.hasAccount && !s.emailVerified ? " · email not verified (won't receive campaigns)" : ""}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <SubscriberBadge status={s.status} />
                    {s.unsubscribeReason && (
                      <p className="mt-1 max-w-[12rem] text-xs text-gray-500">“{s.unsubscribeReason}”</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-gray-700">{SOURCE_LABEL[s.source] ?? s.source}</td>
                  <td className="py-3 pr-4 text-right tabular-nums text-gray-700">{s.courses}</td>
                  <td className="py-3 pr-4 text-gray-600">{timeAgo(s.updatedAt)}</td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {s.status !== "UNSUBSCRIBED" && (
                        <button
                          type="button"
                          title="Unsubscribe"
                          disabled={busy === s.id}
                          onClick={() => {
                            if (window.confirm(`Unsubscribe ${s.email}? They won't get campaigns until they subscribe again themselves.`))
                              run(s.id, () => adminUnsubscribe(token, s.id), `${s.email} is unsubscribed.`);
                          }}
                          className="rounded border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50"
                        >
                          <UserMinus className="h-4 w-4" aria-hidden />
                          <span className="sr-only">Unsubscribe {s.email}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        title="Delete record"
                        disabled={busy === s.id}
                        onClick={() => {
                          if (window.confirm(`Delete every record of ${s.email} from the email list? Use this for data deletion requests. This can't be undone.`))
                            run(s.id, () => deleteSubscriber(token, s.id), `${s.email} was deleted from the list.`);
                        }}
                        className="rounded border border-gray-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                        <span className="sr-only">Delete {s.email}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {data && data.total > data.limit && (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>
              Page {page} of {pages} · {data.total.toLocaleString()} people
            </span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50">
                Previous
              </button>
              <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50">
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
