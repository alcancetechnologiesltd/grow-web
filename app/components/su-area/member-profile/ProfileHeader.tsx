"use client";

import React from "react";
import { Edit3, Save, X, Loader2 } from "lucide-react";

type Props = {
  isEditing: boolean;
  setIsEditing: (v: boolean) => void;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
};

export default function ProfileHeader({
  isEditing,
  setIsEditing,
  isSaving,
  onSave,
  onCancel,
}: Props) {
  return (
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
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#0d9488] text-white text-sm font-medium rounded-lg hover:bg-[#0b7f73] transition-colors w-full sm:w-auto"
        >
          <Edit3 className="h-4 w-4" />
          Edit Profile
        </button>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onSave}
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
            onClick={onCancel}
            disabled={isSaving}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
