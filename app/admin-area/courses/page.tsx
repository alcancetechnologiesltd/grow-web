"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Loader2, Plus } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  builderApi,
  Category,
  courseSlug,
  CourseListItem,
  fetchCategories,
} from "../../../lib/course-builder-api";
import { useCourseEditorBase } from "../../../lib/staff-area";
import { coverUrl } from "../../../lib/image";

/** "1 module", "2 modules". */
const plural = (n: number | null | undefined, word: string) =>
  `${n ?? 0} ${word}${n === 1 ? "" : "s"}`;

export default function AdminCoursesPage() {
  const auth = useAuth();
  const router = useRouter();
  const base = useCourseEditorBase();
  const [courses, setCourses] = useState<CourseListItem[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    categoryId: "",
    description: "",
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    setLoadError(null);
    try {
      const [list, cats] = await Promise.all([
        builderApi(auth.token).listCourses(),
        fetchCategories(),
      ]);
      setCourses(list);
      setCategories(cats);
    } catch (err) {
      setLoadError((err as Error).message || "Couldn't load courses.");
    }
  }, [auth?.token]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await builderApi(auth?.token).createCourse({
        title: form.title.trim(),
        slug: courseSlug(form.title),
        description: form.description.trim() || undefined,
        categoryId: form.categoryId || undefined,
        tutorName: "AlcanceNG Team",
      });
      router.push(`${base}/${created.id}`);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="mt-1 text-sm text-gray-600">
            Build courses from YouTube videos, text, documents and quizzes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]"
        >
          <Plus className="h-4 w-4" aria-hidden /> New course
        </button>
      </div>

      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {creating && (
        <form
          onSubmit={create}
          className="space-y-4 rounded-lg bg-white p-5 shadow"
        >
          <h2 className="font-semibold text-gray-900">New course</h2>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Title</span>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              maxLength={200}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900"
              placeholder="e.g. Excel for Beginners"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Category</span>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="mt-1 w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900"
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">
              Short description
            </span>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900"
            />
          </label>
          <p className="text-xs text-gray-500">
            New courses start as drafts. Add lessons, then publish.
          </p>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              )}
              Create and add lessons
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="text-sm text-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loadError && courses === null ? (
        <div
          role="alert"
          className="rounded border border-red-100 bg-red-50 p-4 text-sm text-red-800"
        >
          <p>Couldn&apos;t load courses. {loadError}</p>
          <button
            type="button"
            onClick={() => load()}
            className="mt-3 rounded bg-[#D84315] px-4 py-2 font-medium text-white hover:bg-[#BF360C]"
          >
            Try again
          </button>
        </div>
      ) : courses === null ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading
          courses…
        </div>
      ) : courses.length === 0 ? (
        <p className="text-sm text-gray-600">No courses yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <Link
              key={c.id}
              href={`${base}/${c.id}`}
              className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md"
            >
              {c.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverUrl(c.thumbnailUrl, 480)}
                  alt=""
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-linear-to-br from-[#D84315] to-[#FF8A50]">
                  <BookOpen className="h-10 w-10 text-white/70" aria-hidden />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold leading-snug text-gray-900 group-hover:text-[#D84315]">
                    {c.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      c.published
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {c.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {c.category?.name ?? "No category"}
                </p>
                <p className="mt-3 text-sm text-gray-600">
                  {plural(c.moduleCount, "module")} ·{" "}
                  {plural(c.lessonCount, "lesson")} ·{" "}
                  {plural(c.studentCount, "student")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
