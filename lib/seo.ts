/**
 * Search and sharing helpers: the site's public URL, course URLs, and the
 * schema.org data Google reads for rich results.
 */
import { coursePriceUsd } from "./purchases-api";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://grow.alcance.ng"
).replace(/\/$/, "");
export const SITE_NAME = "Grow with AlcanceNG";
/** 1200×630 PNG shared on WhatsApp, X, LinkedIn and Facebook. */
export const DEFAULT_OG_IMAGE = "/og-home.png";
export const SITE_DESCRIPTION =
  "Practical, project-based online courses in AI, programming, cyber security, DevOps, data analysis, web development and digital marketing, built for learners in Nigeria and across Africa.";

/**
 * Open Graph defaults. Next.js replaces (does not merge) a parent's
 * openGraph when a page sets its own, so pages spread these in.
 */
export const OG_DEFAULTS = {
  type: "website" as const,
  siteName: SITE_NAME,
  locale: "en_NG",
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  images: [
    {
      url: DEFAULT_OG_IMAGE,
      width: 1200,
      height: 630,
      alt: "Grow with AlcanceNG: learn skills that pay",
    },
  ],
};

export const LOGO_URL = `${SITE_URL}/images/icons/alcance-in-512x512.png`;

/** Alcance's real profiles, as linked from alcance.ng (also used by the footer). */
export const SOCIAL_PROFILES = [
  { name: "X (Twitter)", href: "https://x.com/alcanceNG" },
  { name: "Instagram", href: "https://instagram.com/alcance.ng" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/alcance-technologies/",
  },
  { name: "GitHub", href: "https://github.com/alcancetechnologiesltd" },
] as const;
const SAME_AS = SOCIAL_PROFILES.map((p) => p.href);

type CourseLike = {
  id?: string;
  slug?: string | null;
  title?: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  updatedAt?: string;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  isDiscountActive?: boolean;
  moduleCount?: number;
  lessonCount?: number;
  quizCount?: number;
  category?: { name?: string } | null;
  tutorName?: string | null;
};

/** The one public URL path for a course: its slug, else its id. */
export const coursePath = (c: { id?: string; slug?: string | null }) =>
  `/courses/${encodeURIComponent(c.slug || c.id || "")}`;

/** A category's page: /courses/category/<slug>. */
export const categoryPath = (c: { slug: string }) =>
  `/courses/category/${encodeURIComponent(c.slug)}`;

/**
 * A course cover sized for link previews: 1200×630 JPEG. The stored covers
 * are full-size PNGs (up to 3 MB), which WhatsApp won't preview. Non-
 * Cloudinary and signed URLs come back unchanged.
 */
export function ogImageUrl(url: string): string {
  const marker = "/image/upload/";
  const i = url.indexOf(marker);
  if (!url.includes("res.cloudinary.com") || i < 0) return url;
  const parts = url.slice(i + marker.length).split("/");
  // Drop existing transformation segments (e.g. f_auto,q_auto,w_1280).
  while (
    parts.length > 1 &&
    !/^v\d+$/.test(parts[0]) &&
    parts[0].split(",").every((p) => /^[a-z]{1,3}_[^/]+$/.test(p))
  ) {
    parts.shift();
  }
  return `${url.slice(0, i + marker.length)}f_jpg,q_auto:good,c_fill,g_auto,w_1200,h_630/${parts.join("/")}`;
}

/**
 * Rough study time for Google's course "workload" (ISO 8601 duration):
 * about 30 minutes per lesson and 15 per quiz, at least one hour.
 */
export function courseWorkload(c: {
  lessonCount?: number;
  quizCount?: number;
}) {
  const minutes = (c.lessonCount ?? 0) * 30 + (c.quizCount ?? 0) * 15;
  if (minutes <= 0) return undefined;
  return `PT${Math.max(1, Math.round(minutes / 60))}H`;
}

/** Plain text for meta descriptions, cut on a word near `max` characters. */
export function metaDescription(text: string | null | undefined, max = 160) {
  const plain = (text || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

export const organizationJsonLd = () => ({
  "@type": "Organization",
  "@id": "https://alcance.ng/#organization",
  name: "Alcance Technologies Ltd",
  alternateName: "AlcanceNG",
  url: "https://alcance.ng/",
  logo: LOGO_URL,
  sameAs: SAME_AS,
});

/** schema.org Course, with the price and online mode Google's course rich results ask for. */
export function courseJsonLd(c: CourseLike) {
  const url = `${SITE_URL}${coursePath(c)}`;
  const price = coursePriceUsd({
    priceUsd: c.priceUsd ?? null,
    discountedPriceUsd: c.discountedPriceUsd ?? null,
    isDiscountActive: !!c.isDiscountActive,
  });
  const workload = courseWorkload(c);
  return {
    "@type": "Course",
    "@id": `${url}#course`,
    name: c.title,
    description: metaDescription(c.description, 500),
    url,
    ...(c.thumbnailUrl ? { image: ogImageUrl(c.thumbnailUrl) } : {}),
    inLanguage: "en",
    provider: { "@id": "https://alcance.ng/#organization" },
    ...(c.category?.name ? { about: c.category.name } : {}),
    ...(price !== null
      ? {
          offers: {
            "@type": "Offer",
            category: price === 0 ? "Free" : "Paid",
            price: price.toFixed(2),
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url,
          },
        }
      : {}),
    hasCourseInstance: {
      "@type": "CourseInstance",
      // Self-paced: learners start any time and keep access.
      courseMode: "Online",
      ...(workload ? { courseWorkload: workload } : {}),
      // A named tutor is a Person; "AlcanceNG Team" and the like are Alcance.
      instructor:
        c.tutorName && !/team|alcance/i.test(c.tutorName)
          ? { "@type": "Person", name: c.tutorName }
          : { "@id": "https://alcance.ng/#organization" },
    },
  };
}

/** A <script type="application/ld+json"> body, safe to inline in HTML. */
export const jsonLdString = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
