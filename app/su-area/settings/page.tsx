import React from "react";
import { Settings } from "lucide-react";
import PaymentSettings from "../../admin-area/settings/PaymentSettings";

export default function SuSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-gray-700" />
        <h1 className="text-xl font-bold">Platform Settings</h1>
      </div>

      <PaymentSettings />

      <div className="bg-white rounded-lg shadow p-4">
        <h4 className="font-semibold">Global Settings</h4>
        <div className="mt-3 text-sm text-gray-600">
          Manage platform-wide preferences and integrations.
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <button className="px-3 py-2 bg-[#0d9488] text-white rounded">
            Manage Integrations
          </button>
          <button className="px-3 py-2 border rounded">Edit Appearance</button>
        </div>
      </div>
    </div>
  );
}
