/**
 * Course search for the header suggestions, the catalogue and My Courses.
 *
 * Runs in the browser over the catalogue (ten-odd courses with their module
 * and lesson titles), so results update on every keystroke. A course matches
 * when every word of the search is found somewhere in it: title, category,
 * a module or lesson title, the tutor, or the description. Words match by
 * prefix ("auto" finds "automation"), by stem ("dashboards" finds
 * "dashboard"), through a few synonyms ("excel" finds "spreadsheets") and
 * with one typo allowed in longer words ("analitics"). Results are ranked:
 * a title match beats an outline match, which beats the description.
 */

export type SearchOutline = {
  category?: string | null;
  modules?: { title: string; lessons: string[] }[];
};

export type SearchableCourse = {
  id: string;
  title: string;
  description?: string | null;
  tutorName?: string | null;
  category?: { name?: string | null } | null;
};

export type SearchResult<T> = {
  course: T;
  score: number;
  /** Module or lesson titles that matched, when the title itself did not. */
  covers: string[];
};

/** Lowercase, accents and punctuation removed (keeps + and # for C++/C#). */
export function normalise(text: string | null | undefined): string {
  return (text ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "of", "for", "to", "in", "on", "with",
  "about", "how", "i", "my", "me", "course", "courses", "class", "classes",
  "learn", "learning", "tutorial", "want",
]);

/**
 * Words that describe a level or format rather than a topic ("for
 * beginners", "online"). They help ranking but are not required, since
 * course titles rarely say them.
 */
const SOFT_WORDS = new Set([
  "beginner", "beginners", "basic", "basics", "intro", "introduction",
  "intermediate", "advanced", "online", "complete", "full", "training",
  "masterclass", "practical", "nigeria", "nigerian",
]);

/** Words that mean the same thing here; any one finds the others. */
const SYNONYM_GROUPS: string[][] = [
  ["ai", "artificial intelligence"],
  ["chatgpt", "gpt", "openai"],
  ["js", "javascript"],
  ["ts", "typescript"],
  ["node", "nodejs"],
  ["frontend", "front end"],
  ["backend", "back end"],
  ["powerbi", "power bi"],
  ["excel", "spreadsheet", "google sheets"],
  ["database", "sql", "postgres", "postgresql"],
  ["api", "rest"],
  ["website", "web"],
  ["seo", "search engine"],
  ["ads", "advert", "advertising", "adverts"],
  ["social media", "instagram", "tiktok", "facebook"],
  ["email", "newsletter"],
  ["automation", "automate", "workflow", "zapier", "n8n"],
  ["analytics", "analysis", "analyse", "analyze", "analyst"],
  ["dashboard", "report", "visualisation", "visualization"],
  ["video", "youtube", "reels"],
  ["prompt", "prompting"],
  ["copywriting", "writing"],
  ["design", "canva"],
  ["business", "sme", "small business"],
];

const SYNONYMS = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    SYNONYMS.set(term, group.filter((t) => t !== term));
  }
}

/** A rough English stem: enough for plurals and -ing/-ed forms. */
function stem(word: string): string {
  if (word.length <= 4) return word;
  return word
    .replace(/(ies)$/, "y")
    .replace(/(ing|ed|es|s)$/, "")
    .replace(/(isation|ization)$/, "ise");
}

/** Edit distance, stopping early once it exceeds `max`. */
function withinEdits(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** The words of a search, without filler words; at most eight. */
export function queryWords(query: string): string[] {
  const words = normalise(query).split(" ").filter(Boolean);
  const kept = words.filter((w) => !STOP_WORDS.has(w));
  return [...new Set(kept.length ? kept : words)].slice(0, 8);
}

type Field = { text: string; words: string[]; weight: number; label?: string };

/**
 * How well one search word matches a field: 1 exact or synonym, 0.85 prefix
 * or same stem, 0.5 a typo away; 0 when it does not match.
 */
function matchWord(q: string, field: Field): number {
  let best = 0;
  const qStem = stem(q);
  for (const w of field.words) {
    if (w === q) return 1;
    if (w.startsWith(q) || stem(w) === qStem) best = Math.max(best, 0.85);
    else if (best < 0.5 && q.length >= 4 && w.length >= 4 && q[0] === w[0]) {
      if (withinEdits(q, w, q.length >= 8 ? 2 : 1)) best = 0.5;
    }
  }
  if (best < 1) {
    for (const alt of SYNONYMS.get(q) ?? []) {
      // Multi-word synonyms ("power bi") match as a phrase.
      const hit = alt.includes(" ")
        ? ` ${field.text} `.includes(` ${alt} `)
        : field.words.includes(alt);
      if (hit) return 1;
    }
  }
  return best;
}

const fieldCache = new WeakMap<
  object,
  { outline: SearchOutline | undefined; fields: Field[] }
>();

function fieldsOf(course: SearchableCourse, outline?: SearchOutline): Field[] {
  const cached = fieldCache.get(course);
  if (cached && cached.outline === outline) return cached.fields;
  const field = (raw: string | null | undefined, weight: number, label?: string) => {
    const text = normalise(raw);
    return { text, words: text.split(" ").filter(Boolean), weight, label };
  };
  const fields: Field[] = [
    field(course.title, 10),
    field(outline?.category ?? course.category?.name, 6),
    field(course.tutorName, 3),
    field(course.description, 2),
  ];
  for (const m of outline?.modules ?? []) {
    fields.push(field(m.title, 4, m.title.replace(/^Module \d+:\s*/i, "")));
    for (const l of m.lessons) fields.push(field(l, 3, l));
  }
  const out = fields.filter((f) => f.words.length);
  fieldCache.set(course, { outline, fields: out });
  return out;
}

/**
 * The courses matching `query`, best first. With an empty query every
 * course is returned in its original order.
 */
export function searchCourses<T extends SearchableCourse>(
  courses: T[],
  query: string,
  outlines?: Record<string, SearchOutline | undefined>,
): SearchResult<T>[] {
  const words = queryWords(query);
  if (!words.length) {
    return courses.map((course) => ({ course, score: 0, covers: [] }));
  }
  const phrase = normalise(query);
  const allSoft = words.every((w) => SOFT_WORDS.has(w));
  const results: SearchResult<T>[] = [];

  courses.forEach((course, order) => {
    const fields = fieldsOf(course, outlines?.[course.id]);
    let score = 0;
    let titleMatched = true;
    const covers = new Set<string>();
    for (const q of words) {
      let best = 0;
      let bestField: Field | null = null;
      for (const f of fields) {
        const m = matchWord(q, f) * f.weight;
        if (m > best) {
          best = m;
          bestField = f;
        }
      }
      if (!best) {
        if (SOFT_WORDS.has(q) && !allSoft) continue;
        return; // every topic word must match somewhere
      }
      score += best;
      if (bestField !== fields[0]) titleMatched = false;
      if (bestField?.label) covers.add(bestField.label);
    }
    if (phrase.length > 2 && ` ${fields[0]?.text} `.includes(` ${phrase}`)) {
      score += 8; // the whole search is in the title
    }
    // Lessons containing the whole search beat scattered word matches.
    const lessonPhrase = fields.find(
      (f) => f.label && phrase.includes(" ") && f.text.includes(phrase),
    );
    if (lessonPhrase) {
      score += 4;
      covers.add(lessonPhrase.label!);
    }
    results.push({
      course,
      score: score - order * 0.001, // stable for equal scores
      covers: titleMatched ? [] : [...covers].slice(0, 2),
    });
  });

  return results.sort((a, b) => b.score - a.score);
}

/** Simple yes/no match on a few fields (My Courses). */
export function matchesSearch(
  query: string,
  ...texts: (string | null | undefined)[]
): boolean {
  const words = queryWords(query);
  if (!words.length) return true;
  const field: Field = (() => {
    const text = normalise(texts.join(" "));
    return { text, words: text.split(" ").filter(Boolean), weight: 1 };
  })();
  const allSoft = words.every((w) => SOFT_WORDS.has(w));
  return words.every(
    (q) => matchWord(q, field) > 0 || (SOFT_WORDS.has(q) && !allSoft),
  );
}

/** Splits `text` into parts, marking the words that start like a search word. */
export function highlightParts(
  text: string,
  query: string,
): { text: string; hit: boolean }[] {
  const words = queryWords(query);
  if (!words.length) return [{ text, hit: false }];
  return text
    .split(/(\s+)/)
    .map((part) => {
      const n = normalise(part);
      return {
        text: part,
        hit: !!n && words.some((q) => n.startsWith(q) || stem(n) === stem(q)),
      };
    });
}

/** Searches offered when nothing matches, and in the empty search box. */
export const POPULAR_SEARCHES = [
  "AI automation",
  "Power BI",
  "Prompt engineering",
  "Web development",
  "Digital marketing",
  "Content creation",
];

/** Records a search (term and result count only) for search insights. */
export function logSearch(term: string, results: number, source: "catalogue" | "header" = "catalogue") {
  const t = term.trim();
  if (t.length < 2 || typeof window === "undefined") return;
  const body = JSON.stringify({ term: t.slice(0, 200), results, source });
  try {
    if (navigator.sendBeacon?.("/api/search-log", new Blob([body], { type: "application/json" }))) return;
  } catch {
    /* fall through */
  }
  fetch("/api/search-log", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => undefined);
}
