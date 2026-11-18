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
  "Practical, project-based online courses in AI, data analysis, web development and digital marketing, built for learners and businesses in Nigeria and across Africa.";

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

/** Alcance's real profiles, as linked from alcance.ng. */
const SAME_AS = [
  "https://x.com/alcanceNG",
  "https://instagram.com/alcance.ng",
  "https://www.linkedin.com/company/alcance-technologies/",
];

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
  category?: { name?: string } | null;
  tutorName?: string | null;
};

/** The one public URL path for a course: its slug, else its id. */
export const coursePath = (c: { id?: string; slug?: string | null }) =>
  `/courses/${encodeURIComponent(c.slug || c.id || "")}`;

/** Plain text for meta descriptions, cut on a word near `max` characters. */
export function metaDescription(text: string | null | undefined, max = 160) {
  const plain = (text || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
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
  return {
    "@type": "Course",
    "@id": `${url}#course`,
    name: c.title,
    description: metaDescription(c.description, 500),
    url,
    ...(c.thumbnailUrl ? { image: c.thumbnailUrl } : {}),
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
    },
  };
}

/** A <script type="application/ld+json"> body, safe to inline in HTML. */
export const jsonLdString = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
