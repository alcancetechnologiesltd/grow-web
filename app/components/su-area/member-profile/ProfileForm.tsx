"use client";

import React from "react";
import { User, Mail, Phone, MapPin } from "lucide-react";

type Props = {
  profile: any;
  isEditing: boolean;
  setProfile: (p: any) => void;
};

export default function ProfileForm({ profile, isEditing, setProfile }: Props) {
  return (
    <div className="lg:col-span-2">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-bold text-black mb-6">
          Personal Information
        </h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Full Name
            </label>
            {isEditing ? (
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0d9488] focus:border-transparent text-black"
              />
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                <User className="h-4 w-4 text-black" />
                <span className="text-black">
                  {profile.name || "Not provided"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Email Address
            </label>
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">{profile.email}</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Email cannot be changed from profile settings
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0d9488] focus:border-transparent text-black"
              />
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="text-black">
                  {profile.phone || "Not provided"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Location
            </label>
            {isEditing ? (
              <input
                type="text"
                value={profile.location}
                onChange={(e) =>
                  setProfile({ ...profile, location: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0d9488] focus:border-transparent text-black"
              />
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-black">
                  {profile.location || "Not provided"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Bio
            </label>
            {isEditing ? (
              <textarea
                value={profile.bio}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0d9488] focus:border-transparent text-black"
                placeholder="Tell us about yourself..."
              />
            ) : (
              <div className="px-3 py-2 bg-gray-50 rounded-lg">
                <p className="text-black">{profile.bio || "No bio provided"}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
