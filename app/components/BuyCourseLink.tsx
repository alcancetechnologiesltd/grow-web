"use client";

import Link from "next/link";
import { useAuth } from "../contexts/AuthContext";
import { storeEnrollmentIntent } from "../../lib/enrollment-intent";

/** Where buying a course starts. The checkout page then hands over to Paystack. */
export const checkoutHref = (courseId: string) =>
  `/courses/checkout?courseId=${encodeURIComponent(courseId)}`;

/**
 * "Buy course" as a real link to checkout, so it can be opened in a new tab,
 * copied and read by screen readers as navigation. Signed-out visitors get
 * the sign-up modal instead, and checkout opens after they sign up.
 */
export default function BuyCourseLink({
  courseId,
  className,
  children,
  ariaLabel,
}: {
  courseId: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  const { signedIn, openSignup } = useAuth();
  return (
    <Link
      href={checkoutHref(courseId)}
      aria-label={ariaLabel}
      data-ga-event="buy_course_click"
      data-ga-label={courseId}
      className={className}
      onClick={(e) => {
        if (signedIn) return;
        // Plain click while signed out: sign up first, then checkout.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        storeEnrollmentIntent(courseId);
        openSignup();
      }}
    >
      {children}
    </Link>
  );
}
