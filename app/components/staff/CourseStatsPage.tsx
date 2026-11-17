"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { fetchOverview, Overview } from "../../../lib/admin-api";
import { CourseTable } from "./StaffOverview";

/**
 * Live per-course numbers (learners, progress, completions, sales). Admins
 * see every course; tutors see the courses they teach.
 */
export default function CourseStatsPage({
  title,
  intro,
  canEdit,
}: {
  title: string;
  intro: string;
  canEdit: boolean;
}) {
  const auth = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.token) return;
    fetchOverview(auth.token, 7)
      .then(setData)
      .catch((err) => setError((err as Error).message));
  }, [auth?.token]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-gray-600">{intro}</p>
      </div>
      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {!data && !error ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading…
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ["Learners", data.totals.enrolments],
              ["Active in the last 7 days", data.totals.activeLearners7d],
              ["Lessons completed (7 days)", data.totals.lessonsCompleted7d],
              ["Course completions", data.totals.completions],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-white p-4 shadow">
                <p className="text-sm text-gray-600">{label}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <CourseTable
            courses={data.courses}
            showRevenue
            editorBase="/admin-area/courses"
            canEdit={canEdit}
            emptyText={
              data.scope === "tutor"
                ? "No courses are linked to you yet. An admin can set you as the tutor in the course editor."
                : undefined
            }
          />
        </>
      ) : null}
    </div>
  );
}
