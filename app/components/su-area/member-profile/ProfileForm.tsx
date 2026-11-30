"use client";

import React, { useId } from "react";
import { User, Mail, Phone, MapPin } from "lucide-react";

type Props = {
  profile: any;
  isEditing: boolean;
  setProfile: (p: any) => void;
};

export default function ProfileForm({ profile, isEditing, setProfile }: Props) {
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    phone: `${uid}-phone`,
    location: `${uid}-location`,
    bio: `${uid}-bio`,
  };
  return (
    <div className="lg:col-span-2">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-bold text-black mb-6">
          Personal Information
        </h3>

        <div className="space-y-6">
          <div>
            <label
              htmlFor={ids.name}
              className="block text-sm font-medium text-black mb-2"
            >
              Full Name
            </label>
            {isEditing ? (
              <input
                type="text"
                id={ids.name}
                required
                aria-required="true"
                autoComplete="name"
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
            <p className="block text-sm font-medium text-black mb-2">
              Email Address
            </p>
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
              <Mail className="h-4 w-4 text-gray-500" aria-hidden="true" />
              <span className="text-gray-600">{profile.email}</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Email cannot be changed from profile settings
            </p>
          </div>

          <div>
            <label
              htmlFor={ids.phone}
              className="block text-sm font-medium text-black mb-2"
            >
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                id={ids.phone}
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0d9488] focus:border-transparent text-black"
              />
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                <Phone className="h-4 w-4 text-gray-500" />
                <span className="text-black">
                  {profile.phone || "Not provided"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor={ids.location}
              className="block text-sm font-medium text-black mb-2"
            >
              Location
            </label>
            {isEditing ? (
              <input
                type="text"
                id={ids.location}
                value={profile.location}
                onChange={(e) =>
                  setProfile({ ...profile, location: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0d9488] focus:border-transparent text-black"
              />
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="text-black">
                  {profile.location || "Not provided"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor={ids.bio}
              className="block text-sm font-medium text-black mb-2"
            >
              Bio
            </label>
            {isEditing ? (
              <textarea
                id={ids.bio}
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
