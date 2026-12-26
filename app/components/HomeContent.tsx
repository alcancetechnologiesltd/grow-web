// Server component: only the parts that need the browser (Header, the hero
// buttons, the featured row, the final call to action) ship as client code.
import Header from "./Header";
import Hero from "./Hero";
import Features from "./Features";
import ValueProposition from "./ValueProposition";
import FeaturedCourses, { type FeaturedCourse } from "./FeaturedCourses";
import Categories from "./Categories";
import HowItWorks from "./HowItWorks";
import InstructorsExpertise from "./InstructorsExpertise";
import CommunityBelonging from "./CommunityBelonging";
import FinalCTA from "./FinalCTA";
import Footer from "./Footer";
import type { CatalogCategory } from "../../lib/catalog";
import {
  SITE_NAME,
  SITE_URL,
  coursePath,
  jsonLdString,
  organizationJsonLd,
} from "../../lib/seo";

export type { FeaturedCourse };

// JSON-LD structured data: the organization, the site, and the real courses
// passed in from the API (none when the catalogue is empty).
function buildJsonLd(courses: FeaturedCourse[] = []) {
  const listed = courses.filter((c) => c?.title && (c.slug || c.id));
  return jsonLdString({
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        publisher: { "@id": "https://alcance.ng/#organization" },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/courses?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      ...(listed.length
        ? [
            {
              "@type": "ItemList",
              itemListElement: listed.map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE_URL}${coursePath(c)}`,
                name: c.title,
              })),
            },
          ]
        : []),
    ],
  });
}

type Props = {
  categories: CatalogCategory[];
  /** Courses per category id; null when the courses could not be loaded. */
  counts: Record<string, number> | null;
  /** The first courses of the catalogue, for the featured row. */
  featured: FeaturedCourse[];
};

export default function HomeContent({ categories, counts, featured }: Props) {
  // Tabs only for categories that have a course in the featured row.
  const featuredCategoryIds = new Set(
    featured.map((c) => c.category?.id).filter(Boolean),
  );
  const tabs = categories
    .filter((c) => featuredCategoryIds.has(c.id))
    .map((c) => ({ id: c.id, name: c.name }));

  return (
    <>
      <div className="min-h-screen">
        <Header />
        <main>
          <Hero />
          <FeaturedCourses courses={featured} categories={tabs} />
          <Features />
          <ValueProposition />
          <Categories categories={categories} counts={counts} />
          <HowItWorks />
          <InstructorsExpertise />
          <CommunityBelonging />
          <FinalCTA />

          {/* JSON-LD */}
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: buildJsonLd(featured) }}
          />
        </main>
        <Footer />
      </div>
    </>
  );
}
