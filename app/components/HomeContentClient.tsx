"use client";

import Header from "./Header";
import Hero from "./Hero";
import Features from "./Features";
import ValueProposition from "./ValueProposition";
import FeaturedCourses from "./FeaturedCourses";
import Categories from "./Categories";
import HowItWorks from "./HowItWorks";
import InstructorsExpertise from "./InstructorsExpertise";
import CommunityBelonging from "./CommunityBelonging";
import FinalCTA from "./FinalCTA";
import Footer from "./Footer";
import { useAuth } from "../contexts/AuthContext";
import {
  SITE_NAME,
  SITE_URL,
  coursePath,
  jsonLdString,
  organizationJsonLd,
} from "../../lib/seo";

// JSON-LD structured data: the organization, the site, and the real courses
// passed in from the API (none when the catalogue is empty).
function buildJsonLd(courses: any[] = []) {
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
  categories?: any[];
  courses?: any[];
};

export default function HomeContent({ categories, courses }: Props) {
  const {
    showLoginModal,
    showSignupModal,
    showForgotPasswordModal,
    showEmailVerificationModal,
    verificationEmail,
    openLogin,
    openSignup,
    closeModals,
  } = useAuth();

  return (
    <>
      <div className="min-h-screen">
        <Header />
        <main>
          <Hero />
          <FeaturedCourses courses={courses} categories={categories} />
          <Features />
          <ValueProposition />
          <Categories categories={categories} courses={courses} />
          <HowItWorks />
          <InstructorsExpertise />
          <CommunityBelonging />
          <FinalCTA />

          {/* JSON-LD */}
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: buildJsonLd(courses) }}
          />
        </main>
        <Footer />
      </div>

    </>
  );
}
