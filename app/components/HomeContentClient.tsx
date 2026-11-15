"use client";

import Header from "./Header";
import Hero from "./Hero";
import Features from "./Features";
import ValueProposition from "./ValueProposition";
import FeaturedCourses from "./FeaturedCourses";
import LearningPaths from "./LearningPaths";
import Categories from "./Categories";
import HowItWorks from "./HowItWorks";
import InstructorsExpertise from "./InstructorsExpertise";
import CommunityBelonging from "./CommunityBelonging";
import FinalCTA from "./FinalCTA";
import Footer from "./Footer";
import Modal from "./Modal";
import LoginModal from "./LoginModal";
import SignupModal from "./SignupModal";
import ForgotPasswordModal from "./ForgotPasswordModal";
import EmailVerificationModal from "./EmailVerificationModal";
import { useAuth } from "../contexts/AuthContext";

// JSON-LD structured data: the organization, the site, and the real courses
// passed in from the API (none when the catalogue is empty).
function buildJsonLd(courses: any[] = []) {
  const provider = {
    "@type": "Organization",
    name: "Alcance Technologies Ltd",
    sameAs: "https://alcance.ng/",
  };
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Alcance Technologies Ltd",
        url: "https://alcance.ng/",
        logo: "https://alcance.ng/og-home.svg",
        sameAs: [
          "https://twitter.com/alcanceNG",
          "https://instagram.com/alcanceNG",
          "https://linkedin.com/company/alcanceNG",
        ],
      },
      {
        "@type": "WebSite",
        name: "Grow with AlcanceNG",
        url: "https://grow.alcance.ng/",
      },
      ...courses
        .filter((c) => c?.title)
        .map((c) => ({
          "@type": "Course",
          name: c.title,
          ...(c.description ? { description: c.description } : {}),
          ...(c.slug
            ? { url: `https://grow.alcance.ng/courses/${c.slug}` }
            : {}),
          provider,
        })),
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
          <LearningPaths />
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

      {/* Auth Modals */}
      <Modal isOpen={showLoginModal} onClose={closeModals}>
        <LoginModal onClose={closeModals} onSwitchToSignup={openSignup} />
      </Modal>

      <Modal isOpen={showSignupModal} onClose={closeModals}>
        <SignupModal onClose={closeModals} onSwitchToLogin={openLogin} />
      </Modal>

      <Modal isOpen={showForgotPasswordModal} onClose={closeModals}>
        <ForgotPasswordModal onClose={closeModals} onSuccess={openLogin} />
      </Modal>

      <Modal isOpen={showEmailVerificationModal} onClose={closeModals}>
        <EmailVerificationModal
          email={verificationEmail}
          onVerify={openLogin}
          onClose={openSignup}
        />
      </Modal>
    </>
  );
}
