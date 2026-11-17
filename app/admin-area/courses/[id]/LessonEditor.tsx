"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FileText,
  ListChecks,
  Loader2,
  Plus,
  Trash2,
  Type,
  Upload,
  Video,
} from "lucide-react";
import {
  builderApi,
  BuilderContent,
  BuilderLesson,
  BuilderQuestion,
  YouTubeInfo,
} from "../../../../lib/course-builder-api";
import { uploadFile } from "../../../../lib/upload";
import { youTubeId } from "../../../../lib/lms";

const DEFAULT_TITLE = "New lesson";

const blank = (contentType: BuilderContent["contentType"]): BuilderContent => ({
  // Local key only (not sent): keeps each card's state with it when moved.
  id: `new-${Math.random().toString(36).slice(2)}`,
  contentType,
  title: "",
  text: "",
  mediaUrl: "",
});

const blankQuestion = (): BuilderQuestion => ({
  text: "",
  options: [
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ],
});

export default function LessonEditor({
  lesson,
  token,
  onChanged,
  onDeleted,
  onDirtyChange,
}: {
  lesson: BuilderLesson;
  token?: string | null;
  onChanged: () => void;
  onDeleted: () => void;
  /** Told whenever the editor gains or loses unsaved changes. */
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const api = builderApi(token);
  const [title, setTitle] = useState(lesson.title);
  const [blocks, setBlocks] = useState<BuilderContent[]>(lesson.contents);
  const [blocksDirty, setBlocksDirty] = useState(false);
  const existingQuiz = lesson.quizzes[0];
  const [quiz, setQuiz] = useState(
    existingQuiz
      ? {
          title: existingQuiz.title,
          passThreshold: existingQuiz.metadata?.passThreshold ?? 70,
          questions: existingQuiz.questions,
        }
      : null,
  );
  const [quizDirty, setQuizDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  // Reset only when switching to another lesson: a reload after saving one
  // part (e.g. the title) must not discard unsaved edits to the others.
  useEffect(() => {
    setTitle(lesson.title);
    setBlocks(lesson.contents);
    setBlocksDirty(false);
    const q = lesson.quizzes[0];
    setQuiz(
      q
        ? {
            title: q.title,
            passThreshold: q.metadata?.passThreshold ?? 70,
            questions: q.questions,
          }
        : null,
    );
    setQuizDirty(false);
    setMessage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  // Unsaved edits: content, quiz, or a title typed but not yet saved (blur).
  const titleDirty = !!title.trim() && title.trim() !== lesson.title;
  const dirty = blocksDirty || quizDirty || titleDirty;
  const dirtyCbRef = useRef(onDirtyChange);
  useEffect(() => {
    dirtyCbRef.current = onDirtyChange;
  }, [onDirtyChange]);
  useEffect(() => {
    dirtyCbRef.current?.(dirty);
  }, [dirty]);
  // Leaving (lesson deleted or switched): nothing unsaved remains here.
  useEffect(() => () => dirtyCbRef.current?.(false), []);

  const run = async (label: string, fn: () => Promise<unknown>, ok: string) => {
    setBusy(label);
    setMessage(null);
    try {
      await fn();
      setMessage({ kind: "ok", text: ok });
      onChanged();
      return true;
    } catch (err) {
      setMessage({ kind: "error", text: (err as Error).message });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const updateBlock = (i: number, patch: Partial<BuilderContent>) => {
    setBlocks((bs) => bs.map((b, j) => (j === i ? { ...b, ...patch } : b)));
    setBlocksDirty(true);
  };
  const moveBlock = (i: number, dir: -1 | 1) => {
    setBlocks((bs) => {
      const next = [...bs];
      const [b] = next.splice(i, 1);
      next.splice(i + dir, 0, b);
      return next;
    });
    setBlocksDirty(true);
  };
  const removeBlock = (i: number) => {
    setBlocks((bs) => bs.filter((_, j) => j !== i));
    setBlocksDirty(true);
  };

  const saveTitle = () =>
    title.trim() && title.trim() !== lesson.title
      ? run(
          "title",
          () => api.renameLesson(lesson.id, title.trim()),
          "Lesson renamed",
        )
      : Promise.resolve(true);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Lesson title
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            maxLength={200}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-lg font-semibold text-gray-900"
          />
        </label>
        <button
          type="button"
          onClick={() =>
            window.confirm(
              "Delete this lesson? Its content, quiz and learners' progress on it will be removed.",
            ) &&
            run(
              "delete",
              () => api.deleteLesson(lesson.id),
              "Lesson deleted",
            ).then((ok) => ok && onDeleted())
          }
          className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden /> Delete lesson
        </button>
      </div>

      {message && (
        <div
          className={`rounded border p-3 text-sm ${
            message.kind === "ok"
              ? "border-green-100 bg-green-50 text-green-800"
              : "border-red-100 bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Content blocks */}
      <section className="space-y-3">
        <h3 className="font-semibold text-gray-900">Content</h3>
        {blocks.length === 0 && (
          <p className="text-sm text-gray-600">
            Add a video, text or a document. Learners see them in this order.
          </p>
        )}
        {blocks.map((b, i) => (
          <BlockCard
            key={b.id ?? i}
            block={b}
            index={i}
            count={blocks.length}
            token={token}
            onChange={(patch) => updateBlock(i, patch)}
            onMove={(dir) => moveBlock(i, dir)}
            onRemove={() => removeBlock(i)}
            onVideoTitle={(t) => {
              if (title === DEFAULT_TITLE || !title.trim()) setTitle(t);
            }}
          />
        ))}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["VIDEO", Video, "Video"],
              ["TEXT", Type, "Text"],
              ["DOCUMENT", FileText, "Document"],
            ] as const
          ).map(([type, Icon, label]) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setBlocks((bs) => [...bs, blank(type)]);
                setBlocksDirty(true);
              }}
              className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-[#D84315]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              <Icon className="h-4 w-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={!blocksDirty || busy !== null}
            onClick={async () => {
              await saveTitle();
              const ok = await run(
                "contents",
                () => api.saveContents(lesson.id, blocks),
                "Content saved",
              );
              if (ok) setBlocksDirty(false);
            }}
            className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy === "contents" && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            )}
            Save content
          </button>
          {blocksDirty && (
            <span className="text-xs text-amber-700">Unsaved changes</span>
          )}
        </div>
      </section>

      {/* Quiz */}
      <section className="space-y-3 border-t border-gray-200 pt-6">
        <div className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-[#D84315]" aria-hidden />
          <h3 className="font-semibold text-gray-900">Quiz</h3>
        </div>
        {!quiz ? (
          <>
            <p className="text-sm text-gray-600">
              Optional. With a quiz, the lesson is complete only when the
              learner passes it.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuiz({
                  title: `${title} quiz`,
                  passThreshold: 70,
                  questions: [blankQuestion()],
                });
                setQuizDirty(true);
              }}
              className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-[#D84315]"
            >
              <Plus className="h-4 w-4" aria-hidden /> Add a quiz
            </button>
          </>
        ) : (
          <QuizEditor
            quiz={quiz}
            onChange={(q) => {
              setQuiz(q);
              setQuizDirty(true);
            }}
            saving={busy === "quiz"}
            dirty={quizDirty}
            onSave={async () => {
              const ok = await run(
                "quiz",
                () => api.saveQuiz(lesson.id, quiz),
                "Quiz saved",
              );
              if (ok) setQuizDirty(false);
            }}
            onRemove={() => {
              if (!existingQuiz) {
                setQuiz(null);
                setQuizDirty(false);
                return;
              }
              if (window.confirm("Remove this quiz and its attempts?")) {
                run(
                  "quiz",
                  () => api.deleteQuiz(lesson.id),
                  "Quiz removed",
                ).then((ok) => ok && setQuiz(null));
              }
            }}
          />
        )}
      </section>
    </div>
  );
}

function BlockCard({
  block,
  index,
  count,
  token,
  onChange,
  onMove,
  onRemove,
  onVideoTitle,
}: {
  block: BuilderContent;
  index: number;
  count: number;
  token?: string | null;
  onChange: (patch: Partial<BuilderContent>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
  onVideoTitle: (title: string) => void;
}) {
  const [yt, setYt] = useState<YouTubeInfo | null>(null);
  const [checking, setChecking] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const label = {
    VIDEO: "Video",
    TEXT: "Text",
    HTML: "HTML",
    DOCUMENT: "Document",
    AUDIO: "Audio",
  }[block.contentType];

  const checkYouTube = async (url: string) => {
    if (!youTubeId(url)) {
      setYt(null);
      return;
    }
    setChecking(true);
    try {
      const info = await builderApi(token).youtube(url);
      setYt(info);
      if (info.embeddable && info.title) onVideoTitle(info.title);
    } catch {
      setYt(null);
    } finally {
      setChecking(false);
    }
  };

  // Check saved YouTube links once when the block first shows.
  useEffect(() => {
    if (block.contentType === "VIDEO" && block.mediaUrl)
      checkYouTube(block.mediaUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const upload = async (file: File, resourceType: "video" | "raw") => {
    setUploadError(null);
    setUploadPct(0);
    try {
      // Lesson files are protected: only enrolled members get a signed link.
      const res = await uploadFile(file, {
        visibility: "protected",
        resourceType,
        onProgress: setUploadPct,
      });
      onChange({
        mediaUrl: res.url,
        ...(res.duration ? { duration: Math.round(res.duration) } : {}),
        ...(resourceType === "raw" && !block.title ? { title: file.name } : {}),
      });
      setYt(null);
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      setUploadPct(null);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {index + 1}. {label}
        </span>
        <div className="flex items-center gap-1">
          <IconButton
            label="Move up"
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <ArrowUp className="h-4 w-4" />
          </IconButton>
          <IconButton
            label="Move down"
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            <ArrowDown className="h-4 w-4" />
          </IconButton>
          <IconButton label="Remove block" onClick={onRemove}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </IconButton>
        </div>
      </div>

      {(block.contentType === "VIDEO" || block.contentType === "AUDIO") && (
        <div className="space-y-2">
          <input
            value={block.mediaUrl ?? ""}
            onChange={(e) => onChange({ mediaUrl: e.target.value })}
            onBlur={(e) => checkYouTube(e.target.value.trim())}
            placeholder="Paste a YouTube link, e.g. https://www.youtube.com/watch?v=…"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
          {checking && <p className="text-xs text-gray-500">Checking video…</p>}
          {yt?.ok && yt.embeddable && (
            <div className="flex items-center gap-3 rounded bg-green-50 p-2">
              {yt.thumbnailUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={yt.thumbnailUrl}
                  alt=""
                  className="h-12 w-20 rounded object-cover"
                />
              )}
              <div className="min-w-0 text-sm">
                <p className="flex items-center gap-1 font-medium text-green-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden /> Plays in the
                  LMS
                </p>
                <p className="truncate text-green-900">
                  {yt.title}{" "}
                  {yt.author && (
                    <span className="text-green-700">· {yt.author}</span>
                  )}
                </p>
              </div>
            </div>
          )}
          {yt && !yt.embeddable && (
            <p className="flex items-start gap-1 rounded bg-amber-50 p-2 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {yt.reason === "embedding_disabled"
                ? "The owner doesn't allow this video to be embedded, so it won't play in the LMS. Pick another video."
                : "This video wasn't found or is private."}
            </p>
          )}
          <UploadButton
            accept="video/mp4,video/quicktime,video/webm,video/x-m4v"
            label="Or upload a video file"
            pct={uploadPct}
            onFile={(f) => upload(f, "video")}
          />
          <textarea
            value={block.text ?? ""}
            onChange={(e) => onChange({ text: e.target.value })}
            rows={2}
            placeholder="Optional note shown under the video"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
        </div>
      )}

      {(block.contentType === "TEXT" || block.contentType === "HTML") && (
        <div className="space-y-2">
          <input
            value={block.title ?? ""}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Heading (optional)"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
          <textarea
            value={block.text ?? ""}
            onChange={(e) => onChange({ text: e.target.value })}
            rows={8}
            placeholder={
              block.contentType === "HTML"
                ? "HTML content"
                : "Write the lesson text…"
            }
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
        </div>
      )}

      {block.contentType === "DOCUMENT" && (
        <div className="space-y-2">
          <input
            value={block.title ?? ""}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Document name shown to learners"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
          <input
            value={block.mediaUrl ?? ""}
            onChange={(e) => onChange({ mediaUrl: e.target.value })}
            placeholder="Link to the document (https://…)"
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
          <UploadButton
            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.zip"
            label="Or upload a file"
            pct={uploadPct}
            onFile={(f) => upload(f, "raw")}
          />
        </div>
      )}

      {uploadError && (
        <p className="mt-2 text-sm text-red-700">{uploadError}</p>
      )}
    </div>
  );
}

function QuizEditor({
  quiz,
  onChange,
  onSave,
  onRemove,
  saving,
  dirty,
}: {
  quiz: { title: string; passThreshold: number; questions: BuilderQuestion[] };
  onChange: (q: {
    title: string;
    passThreshold: number;
    questions: BuilderQuestion[];
  }) => void;
  onSave: () => void;
  onRemove: () => void;
  saving: boolean;
  dirty: boolean;
}) {
  const setQuestion = (qi: number, q: BuilderQuestion) =>
    onChange({
      ...quiz,
      questions: quiz.questions.map((x, i) => (i === qi ? q : x)),
    });

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
        <label>
          <span className="text-sm font-medium text-gray-700">Quiz title</span>
          <input
            value={quiz.title}
            onChange={(e) => onChange({ ...quiz, title: e.target.value })}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
        </label>
        <label>
          <span className="text-sm font-medium text-gray-700">
            Pass mark (%)
          </span>
          <PassMarkInput
            value={quiz.passThreshold}
            onChange={(passThreshold) => onChange({ ...quiz, passThreshold })}
          />
        </label>
      </div>

      {quiz.questions.map((q, qi) => (
        <fieldset key={qi} className="rounded border border-gray-200 p-3">
          <div className="flex items-start gap-2">
            <legend className="sr-only">Question {qi + 1}</legend>
            <span className="mt-2 text-sm font-medium text-gray-500">
              {qi + 1}.
            </span>
            <input
              value={q.text}
              onChange={(e) => setQuestion(qi, { ...q, text: e.target.value })}
              placeholder="Question"
              className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
            />
            <IconButton
              label="Remove question"
              disabled={quiz.questions.length === 1}
              onClick={() =>
                onChange({
                  ...quiz,
                  questions: quiz.questions.filter((_, i) => i !== qi),
                })
              }
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </IconButton>
          </div>
          <div className="mt-2 space-y-1.5 pl-6">
            {q.options.map((o, oi) => (
              <div key={oi} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`q${qi}-correct`}
                  checked={o.isCorrect}
                  onChange={() =>
                    setQuestion(qi, {
                      ...q,
                      options: q.options.map((x, i) => ({
                        ...x,
                        isCorrect: i === oi,
                      })),
                    })
                  }
                  className="accent-[#D84315]"
                  aria-label={`Mark answer ${oi + 1} as correct`}
                />
                <input
                  value={o.text}
                  onChange={(e) =>
                    setQuestion(qi, {
                      ...q,
                      options: q.options.map((x, i) =>
                        i === oi ? { ...x, text: e.target.value } : x,
                      ),
                    })
                  }
                  placeholder={`Answer ${oi + 1}`}
                  className="flex-1 rounded border border-gray-300 px-2 py-1.5 text-sm text-gray-900"
                />
                <IconButton
                  label="Remove answer"
                  disabled={q.options.length <= 2}
                  onClick={() => {
                    const options = q.options.filter((_, i) => i !== oi);
                    if (!options.some((x) => x.isCorrect))
                      options[0] = { ...options[0], isCorrect: true };
                    setQuestion(qi, { ...q, options });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5 text-gray-500" />
                </IconButton>
              </div>
            ))}
            {q.options.length < 6 && (
              <button
                type="button"
                onClick={() =>
                  setQuestion(qi, {
                    ...q,
                    options: [...q.options, { text: "", isCorrect: false }],
                  })
                }
                className="text-xs text-[#D84315] hover:underline"
              >
                + Add answer
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <p className="text-xs text-gray-500">
        Select the radio button next to the correct answer.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            onChange({
              ...quiz,
              questions: [...quiz.questions, blankQuestion()],
            })
          }
          className="inline-flex items-center gap-1.5 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700"
        >
          <Plus className="h-4 w-4" aria-hidden /> Question
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!dirty || saving}
          className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Save quiz
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="text-sm text-red-700 hover:underline"
        >
          Remove quiz
        </button>
        {dirty && (
          <span className="text-xs text-amber-700">Unsaved changes</span>
        )}
      </div>
    </div>
  );
}

function UploadButton({
  accept,
  label,
  pct,
  onFile,
}: {
  accept: string;
  label: string;
  pct: number | null;
  onFile: (f: File) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 hover:text-[#D84315]">
      <Upload className="h-4 w-4" aria-hidden />
      {pct !== null ? `Uploading… ${pct}%` : label}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        disabled={pct !== null}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function IconButton({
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
      className="rounded p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/**
 * Pass mark (1–100). Keeps what is typed, so clearing the field to type a new
 * number doesn't snap back; clamps (or restores the last valid value) on blur.
 */
function PassMarkInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [raw, setRaw] = useState(String(value));
  const clamp = (n: number) => Math.min(100, Math.max(1, Math.round(n)));
  return (
    <input
      type="number"
      min={1}
      max={100}
      inputMode="numeric"
      value={raw}
      onChange={(e) => {
        setRaw(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value.trim() !== "" && Number.isFinite(n) && n >= 1 && n <= 100)
          onChange(Math.round(n));
      }}
      onBlur={() => {
        const n = Number(raw);
        const next =
          raw.trim() !== "" && Number.isFinite(n) ? clamp(n) : value;
        setRaw(String(next));
        if (next !== value) onChange(next);
      }}
      className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900"
    />
  );
}
