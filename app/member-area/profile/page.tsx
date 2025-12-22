"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit3,
  Save,
  X,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

/**
 * `ProfilePage` — user profile view for viewing and editing account information.
 * Integrates with backend API for fetching and updating user data.
 *
 * @returns {JSX.Element} The profile management page.
 */
export default function ProfilePage() {
  const { token, user, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    id: "",
    name: "",
    email: "",
    role: "",
    avatarUrl: null,
    locale: "",
    isVerified: false,
    metadata: {},
    // Additional fields not yet in API response - using placeholders
    phone: "",
    location: "",
    bio: "",
    // Stats (these might come from a different endpoint)
    totalCourses: 0,
    completedCourses: 0,
    totalHours: 0,
    createdAt: "",
    updatedAt: "",
  });

  // Fetch user profile on component mount
  useEffect(() => {
    if (token) {
      fetchProfile();
    }
  }, [token]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await fetch("/api/users/me");
      if (!response.ok) {
        throw new Error("Failed to fetch profile");
      }
      const data = await response.json();

      // Extract user from response (API returns { user: {...} })
      const userData = data.user || data;

      // Update profile state with API data
      setProfile({
        id: userData.id || "",
        name: userData.name || "",
        email: userData.email || "",
        role: userData.role || "",
        avatarUrl: userData.avatarUrl || null,
        locale: userData.locale || "",
        isVerified: userData.isVerified || false,
        metadata: userData.metadata || {},
        // Map metadata fields to profile fields
        phone: userData.metadata?.phone || "",
        location: userData.metadata?.location || "",
        bio: userData.metadata?.bio || "",
        // Keep existing stats for now (these might come from a different endpoint)
        totalCourses: profile.totalCourses,
        completedCourses: profile.completedCourses,
        totalHours: profile.totalHours,
        createdAt: userData.createdAt || "",
        updatedAt: userData.updatedAt || "",
      });
    } catch (err: any) {
      setError(err.message || "Failed to load profile");
      console.error("Profile fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setError(null);

      // Prepare update data
      const updateData = {
        name: profile.name,
        metadata: {
          ...profile.metadata,
          phone: profile.phone,
          location: profile.location,
          bio: profile.bio,
        },
      };

      const response = await fetch("/api/users/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedData = await response.json();

      // Extract user from response (API might return { user: {...} })
      const updatedUser = updatedData.user || updatedData;

      // Update local state with response
      setProfile((prev) => ({
        ...prev,
        name: updatedUser.name || prev.name,
        email: updatedUser.email || prev.email,
        role: updatedUser.role || prev.role,
        avatarUrl: updatedUser.avatarUrl || prev.avatarUrl,
        locale: updatedUser.locale || prev.locale,
        isVerified: updatedUser.isVerified ?? prev.isVerified,
        metadata: updatedUser.metadata || prev.metadata,
        phone: updatedUser.metadata?.phone || prev.phone,
        location: updatedUser.metadata?.location || prev.location,
        bio: updatedUser.metadata?.bio || prev.bio,
        updatedAt: updatedUser.updatedAt || prev.updatedAt,
      }));

      // Update auth context if user data changed
      if (login && updatedUser) {
        login(token!, updatedUser);
      }
      if (login && updatedUser) {
        login(token!, updatedUser);
      }

      setIsEditing(false);
    } catch (err: any) {
      setError(err.message || "Failed to save profile");
      console.error("Profile save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to original data by refetching
    fetchProfile();
    setIsEditing(false);
    setError(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading profile...
        </div>
      </div>
    );
  }

  if (error && !isEditing) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
          <button
            onClick={fetchProfile}
            className="mt-2 px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600">
            Manage your account information and preferences
          </p>
        </div>
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors w-full sm:w-auto"
          >
            <Edit3 className="h-4 w-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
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
                          .map((n) => n[0])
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

            {/* Stats */}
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
                <span className="text-sm text-gray-700 font-medium">
                  Completed
                </span>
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

            {/* Additional Info */}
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

        {/* Profile Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">
              Personal Information
            </h3>

            <div className="space-y-6">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                    <User className="h-4 w-4 text-gray-400" />
                    <span>{profile.name || "Not provided"}</span>
                  </div>
                )}
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span>{profile.email}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Email cannot be changed from profile settings
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span>{profile.phone || "Not provided"}</span>
                  </div>
                )}
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) =>
                      setProfile({ ...profile, location: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span>{profile.location || "Not provided"}</span>
                  </div>
                )}
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                {isEditing ? (
                  <textarea
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <div className="px-3 py-2 bg-gray-50 rounded-lg">
                    <p className="text-gray-700">
                      {profile.bio || "No bio provided"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
