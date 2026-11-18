"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Search, X } from "lucide-react";
import { coursePath } from "@/lib/seo";
import { coverUrl } from "@/lib/image";
import { priceLabel } from "@/lib/purchases-api";
import {
  POPULAR_SEARCHES,
  highlightParts,
  logSearch,
  searchCourses,
  type SearchOutline,
} from "@/lib/course-search";
import { trackEvent } from "../analytics/eventTracking";

type SearchCourse = {
  id: string;
  slug?: string | null;
  title: string;
  description?: string | null;
  tutorName?: string | null;
  thumbnailUrl?: string | null;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  isDiscountActive?: boolean;
  category?: { name?: string | null } | null;
  modules?: SearchOutline["modules"];
};

/** Fired by the catalogue when its own search box changes the ?q= value. */
export const SEARCH_EVENT = "grow:search";

// Loaded once per page view, the first time any search box is used.
let catalogue: Promise<SearchCourse[]> | null = null;
function loadCatalogue(): Promise<SearchCourse[]> {
  catalogue ??= fetch("/api/course-search")
    .then((r) => (r.ok ? r.json() : { items: [] }))
    .then((d) => (Array.isArray(d?.items) ? d.items : []))
    .catch(() => {
      catalogue = null; // try again next time
      return [];
    });
  return catalogue;
}

const MAX_SUGGESTIONS = 5;

function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((p, i) =>
        p.hit ? (
          <mark key={i} className="bg-transparent font-semibold text-[#D84315]">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

/**
 * The header search box. Suggests matching courses as the visitor types
 * (title, category and outline, see lib/course-search); Enter or "See all
 * results" opens the catalogue filtered by the search. Works without
 * JavaScript too: it is a plain GET form to /courses.
 */
export default function HeaderSearch({
  id,
  onNavigate,
}: {
  id: string;
  /** Called before navigating (the mobile menu closes itself). */
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [courses, setCourses] = useState<SearchCourse[] | null>(null);

  // On the catalogue the box shows the current search; elsewhere it is empty.
  useEffect(() => {
    const sync = (e?: Event) => {
      const q =
        e instanceof CustomEvent && typeof e.detail === "string"
          ? e.detail
          : pathname === "/courses"
            ? new URLSearchParams(window.location.search).get("q") ?? ""
            : "";
      if (document.activeElement !== inputRef.current) setValue(q);
    };
    sync();
    window.addEventListener(SEARCH_EVENT, sync);
    const onPop = () => sync();
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener(SEARCH_EVENT, sync);
      window.removeEventListener("popstate", onPop);
    };
  }, [pathname]);

  // Close when clicking or tabbing away.
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, [open]);

  const warm = () => {
    if (!courses) loadCatalogue().then(setCourses);
  };

  const term = value.trim();
  const results = useMemo(() => {
    if (!term || !courses) return [];
    const outlines = Object.fromEntries(
      courses.map((c) => [c.id, { category: c.category?.name, modules: c.modules }]),
    );
    return searchCourses(courses, term, outlines);
  }, [courses, term]);
  const shown = results.slice(0, MAX_SUGGESTIONS);

  // Options: the suggested courses, then "See all results" (or the popular
  // searches while the box is empty).
  const options: { key: string; go: () => void }[] = term
    ? [
        ...shown.map((r) => ({
          key: r.course.id,
          go: () => openCourse(r.course),
        })),
        { key: "all", go: () => searchAll(term) },
      ]
    : POPULAR_SEARCHES.map((p) => ({ key: p, go: () => searchAll(p) }));

  useEffect(() => setActive(-1), [term]);

  function finish() {
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
    onNavigate?.();
  }

  function searchAll(q: string) {
    finish();
    setValue(q);
    router.push(q ? `/courses?q=${encodeURIComponent(q)}` : "/courses");
  }

  function openCourse(c: SearchCourse) {
    logSearch(term, results.length, "header");
    trackEvent("search_suggestion_click", {
      search_term: term,
      course_id: c.id,
      course_title: c.title,
    });
    finish();
    router.push(coursePath(c));
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      warm();
      const n = options.length;
      if (!n) return;
      // Cycles through the options and back to the box itself (-1).
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => {
        const next = i + step;
        return next >= n ? -1 : next < -1 ? n - 1 : next;
      });
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
      } else if (value) {
        e.preventDefault();
        setValue("");
      }
    } else if (e.key === "Enter" && open && active >= 0 && options[active]) {
      e.preventDefault();
      options[active].go();
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    searchAll(term);
  };

  const optionId = (i: number) => `${listId}-opt-${i}`;
  const expanded = open && (term ? courses !== null : true);

  return (
    <form
      ref={rootRef}
      role="search"
      action="/courses"
      method="get"
      onSubmit={onSubmit}
      className="relative w-full"
    >
      <label htmlFor={id} className="sr-only">
        Search courses
      </label>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        name="q"
        type="search"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
        autoComplete="off"
        spellCheck={false}
        maxLength={200}
        placeholder="Search courses, skills or tools"
        enterKeyHint="search"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          warm();
        }}
        onFocus={() => {
          warm();
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        className="w-full rounded-full border border-gray-300 bg-white py-2.5 pl-12 pr-10 text-sm text-gray-900 placeholder:text-gray-500 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue("");
            inputRef.current?.focus();
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {expanded && (
        <div
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          <ul id={listId} role="listbox" aria-label="Course suggestions" className="py-1">
            {term ? (
              <>
                {shown.map((r, i) => (
                  <li
                    key={r.course.id}
                    id={optionId(i)}
                    role="option"
                    aria-selected={active === i}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => openCourse(r.course)}
                    onPointerEnter={() => setActive(i)}
                    className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${
                      active === i ? "bg-orange-50" : ""
                    }`}
                  >
                    <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded bg-linear-to-br from-[#D84315] to-[#FF6F3C]">
                      {r.course.thumbnailUrl ? (
                        <img
                          src={coverUrl(r.course.thumbnailUrl, 160)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <BookOpen className="m-auto mt-2.5 h-5 w-5 text-white/60" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-gray-900">
                        <Highlight text={r.course.title} query={term} />
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {r.covers.length ? (
                          <>
                            Covers: <Highlight text={r.covers[0]} query={term} />
                          </>
                        ) : (
                          r.course.category?.name ?? ""
                        )}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-gray-700">
                      {priceLabel(r.course)}
                    </span>
                  </li>
                ))}
                {shown.length === 0 && (
                  <li className="px-4 py-3 text-sm text-gray-600" role="presentation">
                    No courses match “{term}” yet.
                  </li>
                )}
                <li
                  id={optionId(shown.length)}
                  role="option"
                  aria-selected={active === shown.length}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => searchAll(term)}
                  onPointerEnter={() => setActive(shown.length)}
                  className={`flex cursor-pointer items-center gap-2 border-t border-gray-100 px-4 py-2.5 text-sm font-medium text-[#D84315] ${
                    active === shown.length ? "bg-orange-50" : ""
                  }`}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  {results.length > shown.length
                    ? `See all ${results.length} results for “${term}”`
                    : shown.length
                      ? `Show results for “${term}” in the catalogue`
                      : "Browse all courses"}
                </li>
              </>
            ) : (
              <>
                <li role="presentation" className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Popular searches
                </li>
                {POPULAR_SEARCHES.map((p, i) => (
                  <li
                    key={p}
                    id={optionId(i)}
                    role="option"
                    aria-selected={active === i}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => searchAll(p)}
                    onPointerEnter={() => setActive(i)}
                    className={`flex cursor-pointer items-center gap-2 px-4 py-2 text-sm text-gray-800 ${
                      active === i ? "bg-orange-50" : ""
                    }`}
                  >
                    <Search className="h-4 w-4 text-gray-400" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </>
            )}
          </ul>
          <p className="sr-only" aria-live="polite">
            {term && courses
              ? `${results.length} ${results.length === 1 ? "course" : "courses"} found`
              : ""}
          </p>
        </div>
      )}
    </form>
  );
}
