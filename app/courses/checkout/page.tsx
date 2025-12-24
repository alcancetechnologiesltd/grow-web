"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId");
  const slug = searchParams.get("slug");
  const title = searchParams.get("title");
  const price = searchParams.get("price");
  const tutorName = searchParams.get("tutorName");
  const email = searchParams.get("email");

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-white p-8 shadow">
          <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>

          {/* Course Details */}
          <div className="mt-6 space-y-4">
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Course Details
              </h2>
              <div className="mt-3 space-y-2">
                <p className="text-gray-700">
                  <span className="font-medium">Title:</span>{" "}
                  {title || slug || courseId}
                </p>
                {tutorName && (
                  <p className="text-gray-700">
                    <span className="font-medium">Instructor:</span> {tutorName}
                  </p>
                )}
                <p className="text-gray-700">
                  <span className="font-medium">Price:</span>{" "}
                  <span className="text-xl font-bold text-[#D84315]">
                    {price}
                  </span>
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">Course ID:</span> {courseId}
                </p>
              </div>
            </div>

            {/* User Details */}
            {email && (
              <div className="border-b pb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Your Details
                </h2>
                <div className="mt-3">
                  <p className="text-gray-700">
                    <span className="font-medium">Email:</span> {email}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6">
            <p className="text-sm text-gray-700">
              (This is a placeholder checkout page.)
            </p>
            <div className="mt-4 flex items-center gap-3">
              <button className="rounded bg-[#D84315] px-4 py-2 text-white hover:opacity-90">
                Proceed to Payment
              </button>
              <Link
                href={slug ? `/courses/${slug}` : "/courses"}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Back to course
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
