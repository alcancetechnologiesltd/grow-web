"use client";

import { useAuth } from "@/app/contexts/AuthContext";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  FileText,
  Video,
  Download,
  PlayCircle,
  ChevronLeft,
  ChevronDown,
  User,
} from "lucide-react";
import { handleEnrollmentClick } from "@/lib/enrollment-intent";
import Modal from "../../components/Modal";
import LoginModal from "../../components/LoginModal";
import SignupModal from "../../components/SignupModal";
import ForgotPasswordModal from "../../components/ForgotPasswordModal";
import EmailVerificationModal from "../../components/EmailVerificationModal";
import { lmsCourseUrl } from "@/lib/lms";
import {
  coursePriceUsd,
  formatUsd,
  OFF_BADGE_CLS,
  percentOffLabel,
  priceLabel,
} from "@/lib/purchases-api";

type CourseContent = {
  id?: string;
  title: string;
  text?: string;
  contentType: string;
  mediaUrl?: string;
  order: number;
};

type CourseDetailData = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  published: boolean;
  isEnrolled?: boolean;
  tutorId: string;
  tutorName: string;
  discountedPrice?: number;
  isDiscountActive?: boolean;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  categoryId?: string;
  thumbnailUrl?: string | null;
  category?: {
    id: string;
    name: string;
    slug?: string;
  };
  contents?: CourseContent[];
};

type Props = {
  course: CourseDetailData;
};

export default function CourseDetailClient({ course }: Props) {
  const {
    openSignup,
    token,
    user,
    showLoginModal,
    showSignupModal,
    showForgotPasswordModal,
    showEmailVerificationModal,
    verificationEmail,
    openLogin,
    closeModals,
  } = useAuth();
  const router = useRouter();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Basic HTML sanitizer to strip scripts and inline event handlers.
  // Note: for production use a robust library like `dompurify`.
  const sanitizeHTML = (input: string) => {
    if (!input) return "";
    return input
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/on\w+=\"[^"]*\"/gi, "")
      .replace(/on\w+='[^']*'/gi, "");
  };

  const toggleIndex = (i: number) => {
    setOpenIndex((prev) => (prev === i ? null : i));
  };

  const [docHtmlCache, setDocHtmlCache] = useState<Record<string, string>>({});
  const [docLoading, setDocLoading] = useState<Record<string, boolean>>({});
  const [docError, setDocError] = useState<Record<string, string>>({});

  const getYouTubeEmbed = (url: string) => {
    try {
      if (url.includes("youtu.be/")) {
        const id = url.split("youtu.be/")[1].split(/[?&]/)[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      const u = new URL(url);
      if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
        return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
      }
    } catch (e) {
      return url;
    }
    return url;
  };

  // One-time price in USD (paid in naira at checkout).
  const priceUsd = coursePriceUsd(course);
  const formatPrice = (): string => priceLabel(course);
  const getOriginalPrice = (): string | null =>
    priceUsd !== null && course.priceUsd != null && priceUsd < course.priceUsd
      ? formatUsd(course.priceUsd)
      : null;

  // Sort contents by order
  const sortedContents = course.contents
    ? [...course.contents].sort((a, b) => a.order - b.order)
    : [];

  // Load HTML documents when a panel is opened (cache by panel id)
  useEffect(() => {
    if (openIndex === null) return;
    const content = sortedContents[openIndex];
    if (!content || content.contentType !== "DOCUMENT" || !content.mediaUrl)
      return;

    const url = content.mediaUrl;
    const panelId = `content-${content.id || openIndex}`;

    const isHtml = /\.(html?|htm)(\?.*)?$/i.test(url);
    if (!isHtml) return;

    if (docHtmlCache[panelId] || docLoading[panelId]) return;

    // Use secure proxy URL instead of direct mediaUrl
    const proxyUrl = `/api/courses/${course.id}/document/${openIndex}`;

    setDocLoading((s) => ({ ...s, [panelId]: true }));
    fetch(proxyUrl, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch document");
        return res.text();
      })
      .then((text) => {
        setDocHtmlCache((s) => ({ ...s, [panelId]: sanitizeHTML(text) }));
      })
      .catch(() => {
        setDocError((s) => ({ ...s, [panelId]: "Unable to load document." }));
      })
      .finally(() => setDocLoading((s) => ({ ...s, [panelId]: false })));
  }, [openIndex, sortedContents, course.id]);

  // Get content icon based on type
  const getContentIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case "VIDEO":
        return <Video className="h-5 w-5" aria-hidden="true" />;
      case "DOCUMENT":
        return <FileText className="h-5 w-5" aria-hidden="true" />;
      default:
        return <BookOpen className="h-5 w-5" aria-hidden="true" />;
    }
  };

  // Handle enrollment CTA with intent preservation
  const handleEnroll = () => {
    handleEnrollmentClick(
      course.id,
      !!token,
      (checkoutUrl) => {
        // User is authenticated - go to checkout
        router.push(checkoutUrl);
      },
      () => {
        // User needs to authenticate - open signup modal
        openSignup();
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header/Breadcrumb */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/courses"
            className="inline-flex items-center text-sm text-gray-600 hover:text-[#D84315] transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-1" aria-hidden="true" />
            Back to Courses
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="rounded-lg bg-white p-6 shadow-sm mb-6">
              {/* Category Badge */}
              {course.category && (
                <span className="inline-block rounded bg-[#FFB700] px-3 py-1 text-xs font-semibold text-gray-900 mb-4">
                  {course.category.name}
                </span>
              )}

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {course.title}
              </h1>

              {/* Description */}
              <p className="text-gray-700 leading-relaxed mb-6">
                {course.description}
              </p>

              {/* Instructor */}
              <div className="flex items-center gap-2 text-gray-600">
                <User className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm">
                  By:{" "}
                  <span className="font-semibold text-gray-900">
                    {course.tutorName}
                  </span>
                </span>
              </div>
            </div>

            {/* Course Contents */}
            {sortedContents.length > 0 && (
              <div className="rounded-lg bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <BookOpen
                    className="h-6 w-6 text-[#D84315]"
                    aria-hidden="true"
                  />
                  Course Contents
                </h2>

                <div className="space-y-3">
                  {sortedContents.map((content, index) => {
                    const panelId = `content-${content.id || index}`;
                    const isOpen = openIndex === index;
                    return (
                      <div
                        key={content.id || index}
                        className="overflow-hidden rounded-lg border border-gray-200 transition-shadow"
                      >
                        <div className="flex items-center gap-4 p-4">
                          <div className="shrink-0 text-[#D84315]">
                            {getContentIcon(content.contentType)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => toggleIndex(index)}
                              className="text-left w-full"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="text-sm font-semibold text-gray-900 mb-1">
                                    {content.title}
                                  </h3>
                                  {content.text && (
                                    <p className="text-xs text-gray-600 line-clamp-2">
                                      {content.text}
                                    </p>
                                  )}
                                </div>
                                <div className="ml-4 shrink-0 flex items-center gap-2">
                                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                                    {index + 1}
                                  </span>
                                  <ChevronDown
                                    className={`h-5 w-5 text-gray-500 transition-transform duration-200 ${
                                      isOpen ? "rotate-180 text-[#D84315]" : ""
                                    }`}
                                    aria-hidden="true"
                                  />
                                </div>
                              </div>
                            </button>
                            <div className="mt-2">
                              <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                {content.contentType === "VIDEO" && (
                                  <>
                                    <PlayCircle
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Video
                                  </>
                                )}
                                {content.contentType === "DOCUMENT" && (
                                  <>
                                    <Download
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Document
                                  </>
                                )}
                                {content.contentType !== "VIDEO" &&
                                  content.contentType !== "DOCUMENT" && (
                                    <>{content.contentType}</>
                                  )}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div
                          id={panelId}
                          className={`px-4 pb-4 transition-all duration-200 ${
                            isOpen ? "pt-0 max-h-250" : "max-h-0 p-0"
                          }`}
                          style={{ overflow: "hidden" }}
                          aria-hidden={!isOpen}
                        >
                          {isOpen && (
                            <div className="mt-2">
                              {/* VIDEO: use iframe for YouTube/cloudinary, proxy for others */}
                              {content.contentType === "VIDEO" && (
                                <div className="w-full">
                                  {content.mediaUrl ? (
                                    (() => {
                                      const url = content.mediaUrl || "";
                                      const isYouTube =
                                        /youtu\.be|youtube\.com/.test(url);
                                      const isCloudinary =
                                        /cloudinary\.com/.test(url);
                                      if (isYouTube) {
                                        const src = getYouTubeEmbed(url);
                                        return (
                                          <div className="aspect-video w-full min-h-90 md:min-h-120">
                                            <iframe
                                              src={src}
                                              title={content.title}
                                              allowFullScreen
                                              className="h-full w-full rounded"
                                            />
                                          </div>
                                        );
                                      }
                                      if (
                                        isCloudinary &&
                                        url.includes("/video/")
                                      ) {
                                        return (
                                          <div className="aspect-video w-full min-h-90 md:min-h-120">
                                            <iframe
                                              src={url}
                                              title={content.title}
                                              allowFullScreen
                                              className="h-full w-full rounded"
                                            />
                                          </div>
                                        );
                                      }
                                      // Use secure proxy URL for other videos
                                      const proxyUrl = `/api/courses/${course.id}/video/${index}`;
                                      return (
                                        <video
                                          controls
                                          src={proxyUrl}
                                          className="w-full rounded h-90 md:h-120"
                                        >
                                          Your browser does not support the
                                          video tag.
                                        </video>
                                      );
                                    })()
                                  ) : (
                                    <p className="text-sm text-gray-600">
                                      No video available.
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* DOCUMENT: render inline for PDF/HTML using secure proxy */}
                              {content.contentType === "DOCUMENT" && (
                                <div className="mt-2">
                                  {content.mediaUrl ? (
                                    (() => {
                                      const url = content.mediaUrl || "";
                                      const isPdf = /\.pdf(\?.*)?$/i.test(url);
                                      const isHtml =
                                        /\.(html?|htm)(\?.*)?$/i.test(url);
                                      const panelId = `content-${
                                        content.id || index
                                      }`;

                                      // Use secure proxy URL instead of direct mediaUrl
                                      const proxyUrl = `/api/courses/${course.id}/document/${index}`;

                                      if (isPdf) {
                                        return (
                                          <div className="w-full min-h-90 md:min-h-120">
                                            <iframe
                                              src={proxyUrl}
                                              title={content.title}
                                              className="w-full h-full rounded"
                                            />
                                          </div>
                                        );
                                      }

                                      if (isHtml) {
                                        if (docLoading[panelId]) {
                                          return (
                                            <p className="text-sm text-gray-600">
                                              Loading document...
                                            </p>
                                          );
                                        }
                                        if (docError[panelId]) {
                                          return (
                                            <p className="text-sm text-red-600">
                                              {docError[panelId]}
                                            </p>
                                          );
                                        }
                                        if (docHtmlCache[panelId]) {
                                          return (
                                            <div className="prose max-w-none text-sm text-gray-800">
                                              <div
                                                dangerouslySetInnerHTML={{
                                                  __html: docHtmlCache[panelId],
                                                }}
                                              />
                                            </div>
                                          );
                                        }

                                        // Fallback to iframe via proxy
                                        return (
                                          <div className="w-full min-h-90 md:min-h-120">
                                            <iframe
                                              src={proxyUrl}
                                              title={content.title}
                                              className="w-full h-full rounded"
                                            />
                                          </div>
                                        );
                                      }

                                      // Unknown type -> show download link via proxy
                                      return (
                                        <a
                                          href={proxyUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          download
                                          className="inline-flex items-center gap-2 rounded bg-[#F3F3F3] px-3 py-2 text-sm font-medium text-gray-800"
                                        >
                                          <Download
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                          />
                                          Download Document
                                        </a>
                                      );
                                    })()
                                  ) : (
                                    <p className="text-sm text-gray-600">
                                      No document available.
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* HTML / TEXT rendering */}
                              {(content.contentType === "HTML" ||
                                content.contentType === "TEXT" ||
                                (!content.contentType && content.text)) && (
                                <div className="mt-4 prose max-w-none text-sm text-gray-800">
                                  {content.contentType === "HTML" ? (
                                    <div
                                      dangerouslySetInnerHTML={{
                                        __html: sanitizeHTML(
                                          content.text || ""
                                        ),
                                      }}
                                    />
                                  ) : (
                                    <pre className="whitespace-pre-wrap">
                                      {content.text}
                                    </pre>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              {/* Price Card */}
              <div className="rounded-lg bg-white p-6 shadow-md">
                {/* Course cover (gradient placeholder when none is set) */}
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={`Course cover: ${course.title}`}
                    className="mb-6 aspect-video w-full rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className="mb-6 flex h-48 items-center justify-center rounded-lg"
                    style={{
                      background:
                        "linear-gradient(to bottom right, #D84315, #FF6F3C)",
                    }}
                  >
                    <BookOpen
                      className="h-16 w-16 text-white/30"
                      aria-hidden="true"
                    />
                  </div>
                )}

                {/* Pricing */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {formatPrice()}
                    </span>
                    {getOriginalPrice() && (
                      <span className="text-lg text-gray-500 line-through">
                        {getOriginalPrice()}
                      </span>
                    )}
                    {percentOffLabel(course) && (
                      <span className={OFF_BADGE_CLS}>
                        {percentOffLabel(course)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-gray-600">
                    {priceUsd === null
                      ? "This course isn't on sale yet."
                      : priceUsd === 0
                        ? "Free to start, yours to keep."
                        : "One-time payment. The course is yours for good; nothing renews."}
                  </p>
                </div>

                {/* CTA Button */}
                {course.isEnrolled ? (
                  <button
                    type="button"
                    onClick={() => window.location.assign(lmsCourseUrl(course.id))}
                    className="w-full rounded bg-gray-700 px-6 py-3 text-base font-bold text-white transition-colors hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-gray-700 focus:ring-offset-2"
                    aria-label={`Continue ${course.title}`}
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnroll}
                    disabled={priceUsd === null}
                    className="w-full rounded bg-[#D84315] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {priceUsd === null
                      ? "Coming soon"
                      : priceUsd === 0
                        ? "Start free course"
                        : `Buy course · ${formatUsd(priceUsd)}`}
                  </button>
                )}

                {/* Course Info */}
                <div className="mt-6 space-y-3 border-t pt-6">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                    <span>
                      {sortedContents.length}{" "}
                      {sortedContents.length === 1 ? "lesson" : "lessons"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                    <span>Self-paced learning</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <User className="h-5 w-5" aria-hidden="true" />
                    <span>Expert instruction</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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
    </div>
  );
}
