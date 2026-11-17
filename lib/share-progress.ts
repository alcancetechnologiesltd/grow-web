/**
 * Ready-made posts learners can share when they finish a module or a course.
 * Brand handles and hashtags live here so marketing can change them in one
 * place.
 */
import { HUB_URL } from "./lms";

export const BRAND = {
  /** X and Instagram handle. */
  handle: "@alcanceNG",
  /** LinkedIn shows the company name; @-mentions only link when typed in-app. */
  linkedInName: "AlcanceNG",
  hashtags: ["#DoSmartThings", "#AlcanceNG"],
  links: {
    x: "https://x.com/alcanceNG",
    instagram: "https://www.instagram.com/alcanceNG",
    linkedin: "https://www.linkedin.com/company/alcanceNG",
  },
} as const;

export type Milestone = {
  courseId: string;
  courseTitle: string;
  /** e.g. "Module 3: Adding AI to your workflows"; null when the whole course is done. */
  moduleTitle: string | null;
  /** Modules finished so far and in total, for "3 of 8". */
  modulesDone: number;
  modulesTotal: number;
};

/** Public course page, so friends who click can see what was learned. */
export const coursePublicUrl = (courseId: string) =>
  `${HUB_URL}/courses/${courseId}`;

const moduleName = (title: string) => title.replace(/^Module\s+\d+:\s*/i, "");

/** One sentence on what was achieved, used by every network. */
function headline(m: Milestone, withCount = true): string {
  if (!m.moduleTitle) {
    return `I just completed the "${m.courseTitle}" course`;
  }
  const count = withCount ? ` (module ${m.modulesDone} of ${m.modulesTotal})` : "";
  return `I just completed "${moduleName(m.moduleTitle)}"${count} in the "${m.courseTitle}" course`;
}

/** X: short, because the whole post must fit in 280 characters. */
export function xPost(m: Milestone): string {
  const tags = BRAND.hashtags.join(" ");
  const full = `${headline(m)} with ${BRAND.handle} 🎉\n\nSmall steps, real skills.\n\n${tags}`;
  // X counts any link as 23 characters; keep room for it.
  if (full.length <= 250) return full;
  const short = m.moduleTitle
    ? `Module ${m.modulesDone} of ${m.modulesTotal} done in "${m.courseTitle}" with ${BRAND.handle} 🎉\n\n${tags}`
    : `Course complete: "${m.courseTitle}" with ${BRAND.handle} 🎉\n\n${tags}`;
  return short.length <= 250 ? short : `Another milestone with ${BRAND.handle} 🎉 ${tags}`;
}

/** LinkedIn and Instagram: room for a short story and a call to action. */
export function longPost(m: Milestone, network: "linkedin" | "instagram"): string {
  const who =
    network === "linkedin" ? `${BRAND.linkedInName} (${BRAND.handle})` : BRAND.handle;
  const progress = m.moduleTitle
    ? m.modulesDone < m.modulesTotal
      ? `That's ${m.modulesDone} of ${m.modulesTotal} modules done, and I'm keeping the streak going.`
      : "That's every module done. The final project is next."
    : "Every module done and the final project in. On to putting it to work.";
  const link =
    network === "linkedin"
      ? `\n\nIf you want to learn it too: ${coursePublicUrl(m.courseId)}`
      : `\n\nLearn with us at ${HUB_URL.replace(/^https?:\/\//, "")}`;
  return `${headline(m, false)} on Grow by ${who} 🎉\n\n${progress}\n\nLearning practical skills one module at a time, and actually using them.${link}\n\n${BRAND.hashtags.join(" ")}`;
}

/** Opens X with the post filled in. */
export const xShareUrl = (m: Milestone) =>
  `https://x.com/intent/post?text=${encodeURIComponent(xPost(m))}&url=${encodeURIComponent(coursePublicUrl(m.courseId))}`;

/** Opens LinkedIn's composer with the post filled in (needs a signed-in LinkedIn session). */
export const linkedInShareUrl = (m: Milestone) =>
  `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(longPost(m, "linkedin"))}`;
