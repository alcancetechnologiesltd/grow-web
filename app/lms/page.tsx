"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Loader2, PlayCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useLmsBase } from "./LmsShell";
import { fetchMyCourses, MyCourse } from "../../lib/lms";
import { enrolInCourse } from "../../lib/membership-api";

type CatalogCourse = {
  id: string;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  tutorName?: string | null;
};

export default function MyLearningPage() {
  const auth = useAuth();
  const base = useLmsBase();
  const router = useRouter();
  const [mine, setMine] = useState<MyCourse[] | null>(null);
  const [catalog, setCatalog] = useState<CatalogCourse[]>([]);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.token) return;
    Promise.all([
      fetchMyCourses(auth.token),
      fetch("/api/courses?skip=0&take=100", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => (d?.items ?? []) as CatalogCourse[]),
    ])
      .then(([m, c]) => {
        setMine(m);
        setCatalog(c);
      })
      .catch((err) => setError((err as Error).message));
  }, [auth?.token]);

  const courseHref = (id: string) => `${base}/courses/${id}`;
  const enrolledIds = new Set((mine ?? []).map((c) => c.id));
  const others = catalog.filter((c) => !enrolledIds.has(c.id));

  const start = async (id: string) => {
    setStarting(id);
    setError(null);
    try {
      await enrolInCourse(id, auth?.token);
      router.push(courseHref(id));
    } catch (err) {
      setError((err as Error).message);
      setStarting(null);
    }
  };

  const greeting = auth?.user?.name
    ? `Welcome back, ${String(auth.user.name).split(" ")[0]}`
    : "My learning";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">{greeting}</h1>
      <p className="mt-1 text-sm text-gray-600">
        Pick up where you left off, or start something new.
      </p>

      {error && (
        <div className="mt-6 rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {mine === null ? (
        <div className="mt-10 flex items-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading your
          courses…
        </div>
      ) : (
        <>
          {mine.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold">Continue learning</h2>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {mine.map((c) => (
                  <Link
                    key={c.id}
                    href={courseHref(c.id)}
                    className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md"
                  >
                    <Cover url={c.thumbnailUrl} title={c.title} />
                    <div className="p-4">
                      <h3 className="font-semibold leading-snug group-hover:text-[#D84315]">
                        {c.title}
                      </h3>
                      <div
                        className="mt-3 h-2 rounded-full bg-gray-100"
                        aria-hidden
                      >
                        <div
                          className="h-2 rounded-full bg-[#D84315]"
                          style={{
                            width: `${Math.min(100, Math.round(c.progress || 0))}%`,
                          }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-gray-600">
                        {Math.round(c.progress || 0)}% complete
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-10">
            <h2 className="text-lg font-semibold">
              {mine.length ? "More courses" : "Start a course"}
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Every course is included in your membership.
            </p>
            {others.length === 0 ? (
              <p className="mt-4 text-sm text-gray-600">
                You&apos;ve started every course. New ones are on the way.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
                  >
                    <Cover url={c.thumbnailUrl} title={c.title} />
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-semibold leading-snug">{c.title}</h3>
                      {c.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                          {c.description}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => start(c.id)}
                        disabled={starting !== null}
                        className="mt-4 inline-flex items-center justify-center gap-2 self-start rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C] disabled:opacity-60"
                      >
                        {starting === c.id ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden
                          />
                        ) : (
                          <PlayCircle className="h-4 w-4" aria-hidden />
                        )}
                        Start course
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Cover({ url, title }: { url?: string | null; title: string }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      loading="lazy"
      className="aspect-video w-full object-cover"
    />
  ) : (
    <div
      className="flex aspect-video w-full items-center justify-center"
      style={{
        background: "linear-gradient(to bottom right, #D84315, #FF8A50)",
      }}
      aria-label={title}
    >
      <BookOpen className="h-10 w-10 text-white/70" aria-hidden />
    </div>
  );
}
