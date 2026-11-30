"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Search, Users } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useVerifiedUser } from "../../components/VerifiedSession";
import {
  AdminUser,
  fetchUsers,
  setUserRole,
  timeAgo,
  UserPage,
} from "../../../lib/admin-api";

const ROLES = ["USER", "TUTOR", "STAFF", "ADMIN", "SUPERADMIN"];
const ROLE_LABEL: Record<string, string> = {
  USER: "Learner",
  TUTOR: "Tutor",
  STAFF: "Staff",
  ADMIN: "Admin",
  SUPERADMIN: "Super admin",
};
const PAGE_SIZE = 25;

/** Every account on Grow, live. Super admins can change roles here. */
export default function SuUsersPage() {
  const auth = useAuth();
  const me = useVerifiedUser();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<UserPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    setLoading(true);
    setError(null);
    try {
      setData(
        await fetchUsers(auth.token, {
          search: query,
          role,
          page,
          limit: PAGE_SIZE,
        }),
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [auth?.token, query, role, page]);

  useEffect(() => {
    load();
  }, [load]);

  // Search after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const changeRole = async (u: AdminUser, next: string) => {
    if (next === u.role) return;
    const label = ROLE_LABEL[next] ?? next;
    const grantsAdmin = next === "ADMIN" || next === "SUPERADMIN";
    if (
      !window.confirm(
        `Make ${u.name || u.email} ${label === "Admin" ? "an" : "a"} ${label}?${
          grantsAdmin ? " They will be able to manage courses and settings." : ""
        }`,
      )
    )
      return;
    setSaving(u.id);
    setNotice(null);
    setError(null);
    try {
      await setUserRole(auth?.token, u.id, next);
      setNotice(`${u.name || u.email} is now ${label}.`);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const canEditRoles = me?.role === "SUPERADMIN";
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-gray-700" aria-hidden />
        <div>
          <h1 className="text-xl font-bold">Users</h1>
          <p className="text-sm text-gray-600">
            {data
              ? `${data.total.toLocaleString()} account${data.total === 1 ? "" : "s"}`
              : loading
                ? "Loading…"
                : error
                  ? "Couldn't load accounts"
                  : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-0 flex-1 sm:max-w-sm">
          <span className="sr-only">Search by name or email</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
            aria-hidden
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="w-full rounded border border-gray-300 py-2 pl-9 pr-3 text-sm"
          />
        </label>
        <label>
          <span className="sr-only">Filter by role</span>
          <select
            value={role}
            onChange={(e) => {
              setPage(1);
              setRole(e.target.value);
            }}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {notice && (
        <div className="rounded border border-green-100 bg-green-50 p-3 text-sm text-green-800">
          {notice}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="rounded border border-red-200 bg-white px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-gray-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Email</th>
              <th className="py-2 pr-4 font-medium">Role</th>
              <th className="py-2 pr-4 text-right font-medium">Courses</th>
              <th className="py-2 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-600">
                  <Loader2
                    className="mr-2 inline h-4 w-4 animate-spin"
                    aria-hidden
                  />
                  Loading users…
                </td>
              </tr>
            ) : data && data.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-600">
                  No users match.
                </td>
              </tr>
            ) : (
              data?.items.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="py-3 pr-4 text-gray-900">
                    <Link
                      href={`/su-area/users/${u.id}`}
                      className="font-medium hover:text-[#D84315] hover:underline"
                    >
                      {u.name || u.email || "—"}
                    </Link>
                    {u.id === me?.id && (
                      <span className="ml-2 text-xs text-gray-500">(you)</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-gray-600">
                    {u.email ?? "—"}
                    {u.email && !u.emailVerified && (
                      <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700">
                        unverified
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {canEditRoles && u.id !== me?.id ? (
                      <span className="inline-flex items-center gap-2">
                        <select
                          aria-label={`Role for ${u.name || u.email}`}
                          value={u.role}
                          disabled={saving !== null}
                          onChange={(e) => changeRole(u, e.target.value)}
                          className="rounded border border-gray-300 bg-white px-2 py-1 text-sm"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABEL[r]}
                            </option>
                          ))}
                        </select>
                        {saving === u.id && (
                          <Loader2
                            className="h-4 w-4 animate-spin text-gray-400"
                            aria-hidden
                          />
                        )}
                      </span>
                    ) : (
                      ROLE_LABEL[u.role] ?? u.role
                    )}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums">
                    {u.courses}
                  </td>
                  <td className="py-3 whitespace-nowrap text-gray-600">
                    {timeAgo(u.joinedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
            className="rounded border border-gray-300 px-3 py-1.5 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-gray-600">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page >= pages || loading}
            className="rounded border border-gray-300 px-3 py-1.5 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
