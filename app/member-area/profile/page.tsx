"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import ProfileHeader from "../../components/member-area/member-profile/ProfileHeader";
import ProfileCard from "../../components/member-area/member-profile/ProfileCard";
import ProfileForm from "../../components/member-area/member-profile/ProfileForm";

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
          <svg
            className="h-5 w-5 animate-spin text-gray-600"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            ></path>
          </svg>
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
      <ProfileHeader
        isEditing={isEditing}
        setIsEditing={setIsEditing}
        isSaving={isSaving}
        onSave={handleSave}
        onCancel={handleCancel}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ProfileCard profile={profile} />

        <ProfileForm
          profile={profile}
          isEditing={isEditing}
          setProfile={setProfile}
        />
      </div>
    </div>
  );
}
