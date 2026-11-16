"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { handleEnrollmentClick } from "../../lib/enrollment-intent";
import { fetchCourses } from "../../lib/courses-api";
import Modal from "../components/Modal";
import LoginModal from "../components/LoginModal";
import SignupModal from "../components/SignupModal";
import ForgotPasswordModal from "../components/ForgotPasswordModal";
import EmailVerificationModal from "../components/EmailVerificationModal";
import {
  ArrowLeft,
  Search,
  Filter,
  BookOpen,
  Clock,
  Star,
  TrendingUp,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug?: string;
};

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number | string;
  published: boolean;
  tutorId?: string;
  tutorName?: string;
  discountedPrice?: number | string;
  isDiscountActive?: boolean;
  categoryId?: string;
  category?: Category;
  thumbnailUrl?: string | null;
  contents?: any[];
  rating?: number;
  reviewCount?: number;
  enrollmentCount?: number;
  isEnrolled?: boolean;
};

type Props = {
  categories: Category[];
  courses: Course[];
};

export default function CoursesClient({ categories, courses }: Props) {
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
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [clientCourses, setClientCourses] = useState<Course[]>(courses);

  // Initialize selected category from the `category` query param (id or slug)
  useEffect(() => {
    const param = searchParams?.get("category");
    if (!param) {
      setSelectedCategory("all");
      return;
    }

    if (param === "all") {
      setSelectedCategory("all");
      return;
    }

    // If param matches an id, use it; otherwise try matching by slug
    const byId = categories.find((c) => c.id === param);
    if (byId) {
      setSelectedCategory(byId.id);
      return;
    }

    const bySlug = categories.find((c) => c.slug === param);
    if (bySlug) {
      setSelectedCategory(bySlug.id);
      return;
    }

    // Fallback: use param as-is
    setSelectedCategory(param);
  }, [searchParams, categories]);

  // Refresh courses client-side so we can optionally forward the user's token
  // to the proxy and receive `isEnrolled` flags for the current user.
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetchCourses({}, token ?? undefined);
        if (!mounted) return;
        setClientCourses(res.items || []);
      } catch (err) {
        // ignore — fallback to server-provided `courses`
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [token]);

  // Filter and search courses
  const filteredCourses = useMemo(() => {
    let filtered = clientCourses.filter((course) => course.published);

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (course) => course.categoryId === selectedCategory
      );
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(search) ||
          course.description?.toLowerCase().includes(search) ||
          course.tutorName?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }, [clientCourses, selectedCategory, searchTerm]);

  // Format price
  const formatPrice = (course: Course) => {
    const price =
      typeof course.price === "string"
        ? parseFloat(course.price)
        : course.price;
    const discountedPrice =
      typeof course.discountedPrice === "string"
        ? parseFloat(course.discountedPrice)
        : course.discountedPrice;

    if (price === 0 || price === undefined || price === null || isNaN(price))
      return "FREE";
    if (
      course.isDiscountActive &&
      discountedPrice !== undefined &&
      discountedPrice !== null &&
      !isNaN(discountedPrice)
    ) {
      return `₦${discountedPrice.toLocaleString()}`;
    }
    return `₦${price.toLocaleString()}`;
  };

  // Get original price if there's a discount
  const getOriginalPrice = (course: Course) => {
    const price =
      typeof course.price === "string"
        ? parseFloat(course.price)
        : course.price;
    const discountedPrice =
      typeof course.discountedPrice === "string"
        ? parseFloat(course.discountedPrice)
        : course.discountedPrice;

    if (
      course.isDiscountActive &&
      discountedPrice !== undefined &&
      discountedPrice !== null &&
      !isNaN(discountedPrice) &&
      price > 0 &&
      !isNaN(price)
    ) {
      return `₦${price.toLocaleString()}`;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-4">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="inline-flex items-center rounded-md px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Back
            </button>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Our Courses
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Discover practical AI skills to boost your career and business
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Sidebar Filters */}
          <aside className="mb-8 lg:col-span-1 lg:mb-0">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
                  <Filter className="mr-2 h-5 w-5" aria-hidden="true" />
                  Filters
                </h2>

                {/* Search Input */}
                <div className="relative mb-6">
                  <label htmlFor="search" className="sr-only">
                    Search courses
                  </label>
                  <Search
                    className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    id="search"
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                  />
                </div>

                {/* Category Filter */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-700">
                    Categories
                  </h3>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory("all");
                        router.push("/courses");
                      }}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        selectedCategory === "all"
                          ? "bg-[#D84315] text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      All Courses (
                      {clientCourses.filter((c) => c.published).length})
                    </button>
                    {categories.map((category) => {
                      const count = clientCourses.filter(
                        (c) => c.published && c.categoryId === category.id
                      ).length;
                      return (
                        <button
                          type="button"
                          key={category.id}
                          onClick={() => {
                            setSelectedCategory(category.id);
                            router.push(
                              `/courses?category=${encodeURIComponent(
                                category.id
                              )}`
                            );
                          }}
                          className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            selectedCategory === category.id
                              ? "bg-[#D84315] text-white"
                              : "text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {category.name} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Courses Grid */}
          <main className="lg:col-span-3">
            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-semibold">{filteredCourses.length}</span>{" "}
                {filteredCourses.length === 1 ? "course" : "courses"}
              </p>
            </div>

            {/* Courses Grid */}
            {filteredCourses.length === 0 ? (
              <div className="rounded-lg bg-white p-12 text-center shadow-sm">
                <BookOpen
                  className="mx-auto h-12 w-12 text-gray-400"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  No courses found
                </h3>
                <p className="mt-2 text-gray-600">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course) => {
                  const categoryName =
                    categories.find((c) => c.id === course.categoryId)?.name ||
                    course.category?.name ||
                    "Uncategorized";

                  return (
                    <Link
                      key={course.id}
                      href={`/courses/${course.id}`}
                      onClick={(e: any) => {
                        // If the API indicates the current user is already enrolled,
                        // redirect them to the learning page for that course.
                        if (course.isEnrolled) {
                          e.preventDefault();
                          router.push(
                            `/member-area/users-courses/${course.id}/learning`
                          );
                        }
                      }}
                      className="group block overflow-hidden rounded-lg bg-white shadow-sm transition-all hover:shadow-md"
                    >
                      {/* Course cover (gradient placeholder when none is set) */}
                      <div className="relative h-48 overflow-hidden bg-linear-to-br from-[#D84315] to-[#FF6F3C] p-6">
                        {course.thumbnailUrl && (
                          <>
                            <img
                              src={course.thumbnailUrl}
                              alt={`Course cover: ${course.title}`}
                              loading="lazy"
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div
                              className="absolute inset-0 bg-linear-to-b from-black/30 to-transparent"
                              aria-hidden="true"
                            />
                          </>
                        )}
                        <div className="relative flex h-full flex-col justify-between">
                          <div>
                            <span className="inline-block rounded bg-white/20 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                              {categoryName}
                            </span>
                            {course.isDiscountActive && (
                              <span className="ml-2 inline-block rounded bg-green-500 px-2 py-1 text-xs font-semibold text-white">
                                NEW
                              </span>
                            )}
                          </div>
                          {!course.thumbnailUrl && (
                            <div>
                              <BookOpen
                                className="h-12 w-12 text-white/30"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Course Content */}
                      <div className="p-5">
                        <h3 className="mb-2 text-lg font-bold text-gray-900 group-hover:text-[#D84315]">
                          {course.title}
                        </h3>
                        <p className="mb-4 line-clamp-2 text-sm text-gray-600">
                          {course.description}
                        </p>

                        {/* Course Meta */}
                        <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
                          {course.tutorName && (
                            <span className="flex items-center">
                              <BookOpen
                                className="mr-1 h-3 w-3"
                                aria-hidden="true"
                              />
                              {course.tutorName}
                            </span>
                          )}
                          {course.contents && course.contents.length > 0 && (
                            <span className="flex items-center">
                              <Clock
                                className="mr-1 h-3 w-3"
                                aria-hidden="true"
                              />
                              {course.contents.length}{" "}
                              {course.contents.length === 1
                                ? "lesson"
                                : "lessons"}
                            </span>
                          )}
                        </div>

                        {/* Enrollment (ratings hidden). Ratings UI intentionally disabled. */}
                        {course.enrollmentCount && (
                          <div className="mb-4 flex items-center gap-4 text-xs">
                            <div className="flex items-center text-gray-600">
                              <TrendingUp
                                className="mr-1 h-3 w-3"
                                aria-hidden="true"
                              />
                              {course.enrollmentCount.toLocaleString()} enrolled
                            </div>
                          </div>
                        )}

                        {/* Price */}
                        <div className="flex items-center justify-between border-t pt-4">
                          <div>
                            <span className="text-xl font-bold text-gray-900">
                              {formatPrice(course)}
                            </span>
                            {getOriginalPrice(course) && (
                              <span className="ml-2 text-sm text-gray-500 line-through">
                                {getOriginalPrice(course)}
                              </span>
                            )}
                          </div>
                          {course.isEnrolled ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                router.push(
                                  `/member-area/users-courses/${course.id}/learning`
                                );
                              }}
                              className="text-sm font-semibold text-white bg-gray-700 rounded px-3 py-1 hover:opacity-95"
                              aria-label={`Continue ${course.title}`}
                            >
                              Continue
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();

                                console.log("[CoursesClient] Enroll clicked", {
                                  courseId: course.id,
                                  isAuthenticated: !!token,
                                  hasToken: !!token,
                                });

                                // Use enrollment intent handler for seamless checkout flow
                                handleEnrollmentClick(
                                  course.id,
                                  !!token,
                                  (checkoutUrl) => {
                                    console.log(
                                      "[CoursesClient] Authenticated - navigating to checkout:",
                                      checkoutUrl
                                    );
                                    // User is authenticated - go to checkout
                                    router.push(checkoutUrl);
                                  },
                                  () => {
                                    console.log(
                                      "[CoursesClient] Unauthenticated - opening signup modal"
                                    );
                                    // User needs to authenticate - open signup modal
                                    openSignup();
                                  }
                                );
                              }}
                              onAuxClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                              className="text-sm font-semibold text-white bg-[#D84315] rounded px-3 py-1 hover:opacity-95"
                              aria-label={`Enroll in ${course.title}`}
                            >
                              Enroll
                            </button>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </main>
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
