"use client";

import React from "react";

type Props = {
  profile: any;
};

export default function ProfileCard({ profile }: Props) {
  return (
    <div className="lg:col-span-1">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name || "User"}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto mb-4 object-cover"
            />
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#D84315] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-xl sm:text-2xl font-bold">
                {profile.name
                  ? profile.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")
                      .toUpperCase()
                  : "U"}
              </span>
            </div>
          )}
          <div className="flex items-center justify-center gap-2 mb-2">
            <h2 className="text-xl font-bold text-gray-900">
              {profile.name || "User"}
            </h2>
            {profile.isVerified && (
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}
          </div>
          <p className="text-gray-600 mb-1">{profile.email}</p>
          <p className="text-sm text-gray-700 uppercase tracking-wide font-medium">
            {profile.role || "USER"}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-700 font-medium">
              Total Courses
            </span>
            <span className="font-semibold text-gray-900">
              {profile.totalCourses}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-700 font-medium">Completed</span>
            <span className="font-semibold text-gray-900">
              {profile.completedCourses}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-700 font-medium">
              Hours Learned
            </span>
            <span className="font-semibold text-gray-900">
              {profile.totalHours}h
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-700 font-medium">
              Member Since
            </span>
            <span className="font-semibold text-gray-900">
              {profile.createdAt
                ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                  })
                : "N/A"}
            </span>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-700 font-medium">
                Language
              </span>
              <span className="text-sm font-medium text-gray-900 uppercase">
                {profile.locale || "EN"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-700 font-medium">
                Verification
              </span>
              <span
                className={`text-sm font-medium ${
                  profile.isVerified ? "text-green-700" : "text-orange-600"
                }`}
              >
                {profile.isVerified ? "Verified" : "Pending"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
