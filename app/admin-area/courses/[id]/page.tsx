"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Video,
  ListChecks,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useCourseEditorBase } from "../../../../lib/staff-area";
import {
  builderApi,
  BuilderCourse,
  Category,
  fetchCategories,
} from "../../../../lib/course-builder-api";
import { uploadFile } from "../../../../lib/upload";
import { lmsCourseUrl } from "../../../../lib/lms";
import LessonEditor from "./LessonEditor";
import { AdminUser, fetchUsers } from "../../../../lib/admin-api";

export default function CourseEditorPage() {
  const { id } = useParams<{ id: string }>();
  const auth = useAuth();
  const base = useCourseEditorBase();
  const api = builderApi(auth?.token);
  const [course, setCourse] = useState<BuilderCourse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The open lesson has unsaved edits (reported by LessonEditor).
  const [lessonDirty, setLessonDirty] = useState(false);

  /** True when it's fine to leave the open lesson (nothing unsaved, or confirmed). */
  const confirmLeaveLesson = () =>
    !lessonDirty ||
    window.confirm("This lesson has unsaved changes. Leave it and lose them?");

  const selectLesson = (lessonId: string) => {
    if (lessonId === selectedLesson) return;
    if (!confirmLeaveLesson()) return;
    setLessonDirty(false);
    setSelectedLesson(lessonId);
  };

  // Warn before closing or reloading the tab with unsaved lesson edits.
  useEffect(() => {
    if (!lessonDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [lessonDirty]);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    try {
      setCourse(await builderApi(auth.token).getCourse(id));
    } catch (err) {
      setError((err as Error).message);
    }
  }, [auth?.token, id]);

  useEffect(() => {
    load();
    fetchCategories()
      .then(setCategories)
      .catch(() => undefined);
  }, [load]);

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!course) {
    return error ? (
      <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
        {error}
      </div>
    ) : (
      <div className="flex items-center gap-2 text-gray-600">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading course…
      </div>
    );
  }

  const modules = course.modules;
  const lessonCount = modules.reduce((n, m) => n + m.lessons.length, 0);
  const selected =
    modules.flatMap((m) => m.lessons).find((l) => l.id === selectedLesson) ??
    null;

  /** Moves a module or a lesson one step and saves the new order. */
  const move = (moduleIndex: number, dir: -1 | 1, lessonIndex?: number) => {
    const order = modules.map((m) => ({
      id: m.id,
      lessonIds: m.lessons.map((l) => l.id),
    }));
    if (lessonIndex === undefined) {
      const [m] = order.splice(moduleIndex, 1);
      order.splice(moduleIndex + dir, 0, m);
    } else {
      const lessons = order[moduleIndex].lessonIds;
      const target = lessonIndex + dir;
      if (target >= 0 && target < lessons.length) {
        [lessons[lessonIndex], lessons[target]] = [
          lessons[target],
          lessons[lessonIndex],
        ];
      } else {
        // Past the end of a module: move into the neighbouring module.
        const nextModule = order[moduleIndex + dir];
        if (!nextModule) return;
        const [lessonId] = lessons.splice(lessonIndex, 1);
        if (dir === 1) nextModule.lessonIds.unshift(lessonId);
        else nextModule.lessonIds.push(lessonId);
      }
    }
    act(() => api.reorder(course.id, order));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={base}
            onClick={(e) => {
              if (!confirmLeaveLesson()) e.preventDefault();
            }}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← All courses
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            {course.title}
          </h1>
          <p className="text-sm text-gray-600">
            {modules.length} module{modules.length === 1 ? "" : "s"} ·{" "}
            {lessonCount} lesson{lessonCount === 1 ? "" : "s"} ·{" "}
            <span
              className={course.published ? "text-green-700" : "text-gray-700"}
            >
              {course.published ? "Published" : "Draft"}
            </span>
          </p>
        </div>
        <a
          href={lmsCourseUrl(course.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:border-[#D84315]"
        >
          <ExternalLink className="h-4 w-4" aria-hidden /> Preview in LMS
        </a>
      </div>

      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <CourseDetails
        course={course}
        categories={categories}
        token={auth?.token}
        lessonCount={lessonCount}
        onSaved={load}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
        {/* Outline */}
        <section className="space-y-4 self-start rounded-lg bg-white p-4 shadow">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Curriculum</h2>
            {busy && (
              <Loader2
                className="h-4 w-4 animate-spin text-gray-400"
                aria-hidden
              />
            )}
          </div>
          {modules.length === 0 && (
            <p className="text-sm text-gray-600">
              Start with a module, for example “Getting started”, then add
              lessons to it.
            </p>
          )}
          {modules.map((m, mi) => (
            <div key={m.id} className="rounded border border-gray-200">
              <div className="flex items-center gap-1 border-b border-gray-100 bg-gray-50 px-2 py-2">
                <span
                  className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900"
                  title={m.title}
                >
                  {mi + 1}. {m.title}
                </span>
                <Small
                  label="Rename module"
                  disabled={busy}
                  onClick={() => {
                    const t = window.prompt("Module title", m.title);
                    if (t && t.trim() && t.trim() !== m.title)
                      act(() => api.updateModule(m.id, { title: t.trim() }));
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Small>
                <Small
                  label="Move module up"
                  disabled={busy || mi === 0}
                  onClick={() => move(mi, -1)}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Small>
                <Small
                  label="Move module down"
                  disabled={busy || mi === modules.length - 1}
                  onClick={() => move(mi, 1)}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Small>
                <Small
                  label={
                    m.lessons.length
                      ? "Delete its lessons first"
                      : "Delete module"
                  }
                  disabled={busy || m.lessons.length > 0}
                  onClick={() =>
                    window.confirm(`Delete module “${m.title}”?`) &&
                    act(() => api.deleteModule(m.id))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Small>
              </div>
              <ul className="divide-y divide-gray-100">
                {m.lessons.map((l, li) => {
                  const hasVideo = l.contents.some(
                    (c) => c.contentType === "VIDEO",
                  );
                  const hasQuiz = l.quizzes.length > 0;
                  return (
                    <li
                      key={l.id}
                      className={`flex items-center gap-1 px-2 py-1.5 ${selectedLesson === l.id ? "bg-orange-50" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => selectLesson(l.id)}
                        aria-current={
                          selectedLesson === l.id ? "true" : undefined
                        }
                        className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm text-gray-800 hover:text-[#D84315]"
                      >
                        <span className="truncate">{l.title}</span>
                        {hasVideo && (
                          <Video
                            className="h-3.5 w-3.5 shrink-0 text-gray-400"
                            aria-label="Has video"
                          />
                        )}
                        {hasQuiz && (
                          <ListChecks
                            className="h-3.5 w-3.5 shrink-0 text-gray-400"
                            aria-label="Has quiz"
                          />
                        )}
                        {l.contents.length === 0 && (
                          <span className="shrink-0 text-xs text-amber-700">
                            empty
                          </span>
                        )}
                      </button>
                      <Small
                        label="Move lesson up"
                        disabled={busy || (mi === 0 && li === 0)}
                        onClick={() => move(mi, -1, li)}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Small>
                      <Small
                        label="Move lesson down"
                        disabled={
                          busy ||
                          (mi === modules.length - 1 &&
                            li === m.lessons.length - 1)
                        }
                        onClick={() => move(mi, 1, li)}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Small>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  // Adding opens the new lesson, so check for unsaved edits.
                  if (!confirmLeaveLesson()) return;
                  act(async () => {
                    const lesson = await api.addLesson(m.id, "New lesson");
                    setLessonDirty(false);
                    setSelectedLesson(lesson.id);
                  });
                }}
                className="flex w-full items-center gap-1.5 px-3 py-2 text-sm text-[#D84315] hover:bg-orange-50 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden /> Add lesson
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              const t = window.prompt(
                "Module title",
                modules.length
                  ? `Module ${modules.length + 1}`
                  : "Getting started",
              );
              if (t && t.trim()) act(() => api.addModule(course.id, t.trim()));
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-700 hover:border-[#D84315] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden /> Add module
          </button>
        </section>

        {/* Lesson editor */}
        <section className="min-w-0 rounded-lg bg-white p-5 shadow">
          {selected ? (
            <LessonEditor
              key={selected.id}
              lesson={selected}
              token={auth?.token}
              onChanged={load}
              onDeleted={() => {
                setLessonDirty(false);
                setSelectedLesson(null);
              }}
              onDirtyChange={setLessonDirty}
            />
          ) : (
            <div className="py-16 text-center text-sm text-gray-600">
              Select a lesson to edit it, or add one to a module.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function CourseDetails({
  course,
  categories,
  token,
  lessonCount,
  onSaved,
}: {
  course: BuilderCourse;
  categories: Category[];
  token?: string | null;
  lessonCount: number;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    title: course.title,
    description: course.description ?? "",
    categoryId: course.categoryId ?? "",
    tutorName: course.tutorName ?? "",
    thumbnailUrl: course.thumbnailUrl ?? "",
    priceUsd: course.priceUsd == null ? "" : String(course.priceUsd),
    discountedPriceUsd:
      course.discountedPriceUsd == null ? "" : String(course.discountedPriceUsd),
    isDiscountActive: !!course.isDiscountActive,
    tutorId: course.tutorId ?? "",
  });
  // Tutor accounts that can be linked to this course.
  const [tutors, setTutors] = useState<AdminUser[]>([]);
  useEffect(() => {
    if (!token) return;
    fetchUsers(token, { role: "TUTOR", limit: 100 })
      .then((r) => setTutors(r.items))
      .catch(() => undefined);
  }, [token]);
  const [open, setOpen] = useState(lessonCount === 0);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const toUsd = (v: string): number | null =>
    v.trim() === "" ? null : Math.round(Number(v) * 100) / 100;
  const price = toUsd(form.priceUsd);
  const discount = toUsd(form.discountedPriceUsd);
  const priceError =
    (price !== null && !(price >= 0)) || (discount !== null && !(discount >= 0))
      ? "Prices must be numbers of 0 or more."
      : form.isDiscountActive &&
          (discount === null || price === null || discount >= price)
        ? "A discount needs a price below the regular price."
        : null;

  const save = async (extra: { published?: boolean } = {}) => {
    if (priceError) {
      setMsg({ ok: false, text: priceError });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      await builderApi(token).updateCourse(course.id, {
        priceUsd: price,
        discountedPriceUsd: discount,
        isDiscountActive: form.isDiscountActive,
        tutorId: form.tutorId || null,
        title: form.title.trim(),
        description: form.description.trim(),
        // "" is "No category": send null so the category can be cleared.
        categoryId: form.categoryId || null,
        tutorName: form.tutorName.trim(),
        ...(form.thumbnailUrl ? { thumbnailUrl: form.thumbnailUrl } : {}),
        ...extra,
      });
      setMsg({
        ok: true,
        text:
          extra.published === undefined
            ? "Details saved"
            : extra.published
              ? "Course published"
              : "Course unpublished",
      });
      onSaved();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const uploadCover = async (file: File) => {
    setUploadPct(0);
    try {
      // Covers are public: they show on the catalogue for everyone.
      const res = await uploadFile(file, {
        visibility: "public",
        resourceType: "image",
        onProgress: setUploadPct,
      });
      setForm((f) => ({
        ...f,
        thumbnailUrl: res.url.replace(
          "/image/upload/",
          "/image/upload/f_auto,q_auto,w_1280/",
        ),
      }));
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setUploadPct(null);
    }
  };

  return (
    <section className="rounded-lg bg-white shadow">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="font-semibold text-gray-900"
        >
          Course details {open ? "▾" : "▸"}
        </button>
        <button
          type="button"
          disabled={
            saving ||
            (!course.published && (lessonCount === 0 || price === null))
          }
          title={
            !course.published && lessonCount === 0
              ? "Add at least one lesson first"
              : !course.published && price === null
                ? "Set a price first (0 for a free course)"
                : undefined
          }
          onClick={() =>
            (course.published
              ? window.confirm(
                  "Unpublish? It leaves the catalogue; learners who bought it keep access.",
                )
              : true) && save({ published: !course.published })
          }
          className={`rounded px-4 py-2 text-sm font-medium disabled:opacity-50 ${
            course.published
              ? "border border-gray-300 text-gray-700 hover:bg-gray-50"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          {course.published ? "Unpublish" : "Publish course"}
        </button>
      </div>
      {msg && (
        <p
          className={`mx-4 mb-3 text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}
        >
          {msg.text}
        </p>
      )}
      {open && (
        <div className="grid grid-cols-1 gap-5 border-t border-gray-100 p-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            <Field label="Title">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={200}
                className={inputCls}
              />
            </Field>
            <Field label="Description">
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                rows={4}
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Category">
                <select
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm({ ...form, categoryId: e.target.value })
                  }
                  className={`${inputCls} bg-white`}
                >
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tutor account">
                <select
                  value={form.tutorId}
                  onChange={(e) => {
                    const t = tutors.find((x) => x.id === e.target.value);
                    setForm({
                      ...form,
                      tutorId: e.target.value,
                      // Default the displayed name to the tutor's name.
                      tutorName:
                        t && !form.tutorName.trim()
                          ? (t.name ?? form.tutorName)
                          : form.tutorName,
                    });
                  }}
                  className={`${inputCls} bg-white`}
                >
                  <option value="">No tutor account</option>
                  {form.tutorId && !tutors.some((t) => t.id === form.tutorId) && (
                    <option value={form.tutorId}>Current tutor</option>
                  )}
                  {tutors.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name || t.email}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-xs text-gray-500">
                  {tutors.length
                    ? "This tutor sees the course and its learners in their tutor area."
                    : "No tutor accounts yet: make someone a Tutor in User Management first."}
                </span>
              </Field>
              <Field label="Tutor / author shown">
                <input
                  value={form.tutorName}
                  onChange={(e) =>
                    setForm({ ...form, tutorName: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
            </div>
            <fieldset className="rounded border border-gray-200 p-3">
              <legend className="px-1 text-sm font-medium text-gray-700">
                Price (one-time, USD)
              </legend>
              <p className="text-xs text-gray-500">
                Learners pay once, in naira at the day&apos;s rate, and keep the
                course for good. 0 makes it free; leave empty to keep it off
                sale.
              </p>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Price ($)">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={form.priceUsd}
                    onChange={(e) =>
                      setForm({ ...form, priceUsd: e.target.value })
                    }
                    placeholder="e.g. 15"
                    className={inputCls}
                  />
                </Field>
                <Field label="Discounted price ($)">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={form.discountedPriceUsd}
                    onChange={(e) =>
                      setForm({ ...form, discountedPriceUsd: e.target.value })
                    }
                    placeholder="optional"
                    className={inputCls}
                  />
                </Field>
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.isDiscountActive}
                  onChange={(e) =>
                    setForm({ ...form, isDiscountActive: e.target.checked })
                  }
                />
                Discount is on
              </label>
              {priceError && (
                <p className="mt-2 text-sm text-red-700">{priceError}</p>
              )}
            </fieldset>
            <button
              type="button"
              onClick={() => save()}
              disabled={saving || !form.title.trim() || !!priceError}
              className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              )}
              Save details
            </button>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Cover image</p>
            {form.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.thumbnailUrl}
                alt=""
                className="mt-1 aspect-video w-full rounded object-cover"
              />
            ) : (
              <div className="mt-1 flex aspect-video w-full items-center justify-center rounded bg-gray-100 text-sm text-gray-500">
                No cover yet
              </div>
            )}
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 hover:text-[#D84315]">
              <ImagePlus className="h-4 w-4" aria-hidden />
              {uploadPct !== null
                ? `Uploading… ${uploadPct}%`
                : "Upload image (16:9, e.g. 1280×720)"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploadPct !== null}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCover(f);
                  e.target.value = "";
                }}
              />
            </label>
            <p className="mt-1 text-xs text-gray-500">
              Click “Save details” after uploading.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

const inputCls =
  "mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

function Small({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="rounded p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30"
    >
      {children}
    </button>
  );
}
