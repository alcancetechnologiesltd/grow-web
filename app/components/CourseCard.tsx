"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, LucideIcon } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { handleEnrollmentClick } from "../../lib/enrollment-intent";

interface CourseCardProps {
  title: string;
  instructor: string;
  description?: string;
  rating: number;
  reviewCount: number;
  price: string;
  originalPrice?: string;
  /** e.g. "99% off", shown beside the struck-through price. */
  discountLabel?: string;
  icon: LucideIcon;
  badge?: string;
  href?: string;
  courseId?: string;
  /** Cover image; falls back to the gradient and icon when absent. */
  imageUrl?: string | null;
}

export default function CourseCard({
  title,
  instructor,
  description,
  rating,
  reviewCount,
  price,
  originalPrice,
  discountLabel,
  icon: Icon,
  badge,
  href,
  courseId,
  imageUrl,
}: CourseCardProps) {
  /**
   * CourseCard component displays course information including title, instructor,
   * rating, review count, and pricing details. It also provides an option to enroll
   * in the course with intent-preserving authentication.
   *
   * @param {CourseCardProps} props - The properties for the CourseCard component.
   * @returns {JSX.Element} The rendered CourseCard component.
   */
  const { token, openSignup } = useAuth();
  const router = useRouter();

  const handleEnroll = (e: React.MouseEvent) => {
    e.preventDefault();

    // If courseId is not provided, fall back to old behavior
    if (!courseId) {
      openSignup();
      return;
    }

    // Use the enrollment intent handler
    handleEnrollmentClick(
      courseId,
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

  const cardContent = (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-lg focus-within:ring-2 focus-within:ring-[#D84315] focus-within:ring-offset-2"
      aria-label={`Course: ${title}`}
    >
      <div className="flex h-full flex-col focus:outline-none">
        {/* Course Image */}
        <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`Course cover: ${title}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full items-center justify-center"
              style={{
                background: "linear-gradient(to bottom right, #FFB700, #F57C00)",
              }}
              role="img"
              aria-label={`Course thumbnail: ${title}`}
            >
              <Icon
                className="h-16 w-16 text-white"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>
          )}
          {badge && (
            <div
              className="absolute left-2 top-2 rounded px-2 py-1 text-xs font-bold"
              style={{ backgroundColor: "#FFB700", color: "#1A1A1A" }}
            >
              {badge}
            </div>
          )}
        </div>

        {/* Course Details */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="mb-2 line-clamp-2 text-base font-bold text-gray-900 group-hover:text-[#D84315]">
            {title}
          </h3>
          <p className="mb-1 text-sm" style={{ color: "#666666" }}>
            {instructor}
          </p>

          {description && (
            <p className="mb-2 line-clamp-2 text-sm text-gray-600">
              {description}
            </p>
          )}

          {/* Rating (hidden):
              Ratings UI intentionally commented out — not required for now.
              To re-enable, restore the block below. */}
          {false && (
            <div className="mb-2 flex items-center gap-2">
              <span
                className="text-sm font-bold text-gray-900"
                aria-label={`Rating: ${rating.toFixed(1)} out of 5`}
              >
                {rating.toFixed(1)}
              </span>
              <div
                className="flex items-center gap-0.5"
                role="img"
                aria-label={`${rating.toFixed(1)} star rating`}
              >
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.floor(rating)
                        ? "text-[#FFB700]"
                        : "fill-gray-200 text-gray-200"
                    }`}
                    style={i < Math.floor(rating) ? { fill: "#FFB700" } : {}}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="text-xs" style={{ color: "#666666" }}>
                ({reviewCount.toLocaleString()})
              </span>
            </div>
          )}

          {/* Spacer to push content to bottom */}
          <div className="grow"></div>

          {/* Price */}
          <div className="mb-3 flex items-center gap-2">
            <span
              className={`text-lg font-bold ${
                price === "Free" ? "text-green-600" : "text-gray-900"
              }`}
            >
              {price}
            </span>
            {originalPrice && (
              <span
                className="text-sm line-through"
                style={{ color: "#666666" }}
              >
                {originalPrice}
              </span>
            )}
            {discountLabel && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                {discountLabel}
              </span>
            )}
          </div>

          {/* CTA Button */}
          <button
            type="button"
            className="w-full rounded bg-[#D84315] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
            onClick={handleEnroll}
          >
            {price === "Free" ? "Start free" : price === "Coming soon" ? "View course" : "Buy course"}
          </button>
        </div>
      </div>
    </article>
  );

  // If courseId is provided, wrap in Link for navigation to detail page
  if (courseId) {
    return (
      <Link href={`/courses/${courseId}`} className="block h-full">
        {cardContent}
      </Link>
    );
  }

  // Otherwise, render just the card (for static/demo cards)
  return cardContent;
}
