"use client";

import React from "react";
import { useRouter } from "next/navigation";

export function QuickActions() {
  const router = useRouter();

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h4 className="font-semibold text-gray-900 mb-2">Quick Actions</h4>
      <div className="flex gap-2">
        <button
          className="px-3 py-1 bg-[#0d9488] text-white rounded"
          onClick={() => router.push("/su-area/courses")}
        >
          New Course
        </button>
        <button className="px-3 py-1 border rounded">Reports</button>
      </div>
    </div>
  );
}

export default QuickActions;
