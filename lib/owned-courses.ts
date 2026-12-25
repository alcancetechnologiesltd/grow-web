"use client";

/**
 * Which courses the signed-in visitor owns, fetched in the browser. Catalogue
 * and course pages are cached for everyone, so "Continue" instead of "Buy" is
 * filled in here after the page loads.
 */
import { useEffect, useState } from "react";
import { useAuth } from "@/app/contexts/AuthContext";

/** Course ids from /api/enrolments/my-enrolments, whatever its shape. */
export function enrolledCourseIds(data: unknown): Set<string> {
  const d = data as Record<string, unknown> | unknown[] | null;
  const list: unknown[] = Array.isArray(d)
    ? d
    : ((["data", "enrolments", "items"]
        .map((k) => (d as Record<string, unknown>)?.[k])
        .find(Array.isArray) as unknown[] | undefined) ?? []);
  const ids = new Set<string>();
  for (const e of list as Array<Record<string, any>>) {
    const id = e?.course?.id ?? e?.courseId ?? e?.course_id;
    if (id) ids.add(String(id));
  }
  return ids;
}

/** The ids of the visitor's courses; null while unknown or signed out. */
export function useOwnedCourseIds(): Set<string> | null {
  const { token, authReady } = useAuth();
  const [ids, setIds] = useState<Set<string> | null>(null);
  useEffect(() => {
    if (!authReady || !token) {
      setIds(null);
      return;
    }
    let cancelled = false;
    fetch("/api/enrolments/my-enrolments", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setIds(enrolledCourseIds(data));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authReady, token]);
  return ids;
}
