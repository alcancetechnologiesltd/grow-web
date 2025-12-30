"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardTabs({
  defaultActive = "overview",
}: {
  defaultActive?: string;
}) {
  const [active, setActive] = useState<string>(defaultActive);
  const router = useRouter();

  return (
    <nav className="mb-4 rounded-lg border border-gray-100 p-2 flex gap-2 bg-white">
      <button
        onClick={() => {
          setActive("overview");
          router.push("/member-area");
        }}
        className={`px-3 py-2 rounded text-sm font-medium ${
          active === "overview" ? "bg-gray-100 text-gray-900" : "text-gray-600"
        }`}
        aria-current={active === "overview"}
      >
        Overview
      </button>

      <button
        onClick={() => {
          setActive("courses");
          router.push("/member-area/users-courses");
        }}
        className={`px-3 py-2 rounded text-sm font-medium ${
          active === "courses" ? "bg-gray-100 text-gray-900" : "text-gray-600"
        }`}
      >
        My Courses
      </button>

      <button
        onClick={() => {
          setActive("certifications");
          router.push("/member-area/certificates");
        }}
        className={`px-3 py-2 rounded text-sm font-medium ${
          active === "certifications"
            ? "bg-gray-100 text-gray-900"
            : "text-gray-600"
        }`}
      >
        Certifications
      </button>
    </nav>
  );
}
