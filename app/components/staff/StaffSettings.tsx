import Link from "next/link";
import { KeyRound, UserCog } from "lucide-react";
import PaymentSettings from "../../admin-area/settings/PaymentSettings";
import PrivacyAnalytics from "../../admin-area/settings/PrivacyAnalytics";
import EmailPreferences from "../EmailPreferences";

/** Settings that actually do something, for the staff areas. */
export default function StaffSettings({
  profileHref,
  showPayments,
}: {
  profileHref: string;
  showPayments: boolean;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Account, privacy and platform settings.</p>
      </div>

      {showPayments && <PaymentSettings />}

      <div className="rounded-lg bg-white shadow-sm">
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900">Account</h2>
        </div>
        <div className="divide-y divide-gray-100">
          <Row
            icon={UserCog}
            title="Profile"
            text="Your name, photo and contact details."
            href={profileHref}
            action="Edit profile"
          />
          <Row
            icon={KeyRound}
            title="Password"
            text="We email you a code to set a new password."
            href="/auth/forgot-password"
            action="Change password"
          />
        </div>
      </div>

      <EmailPreferences />

      <PrivacyAnalytics />
    </div>
  );
}

function Row({
  icon: Icon,
  title,
  text,
  href,
  action,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  text: string;
  href: string;
  action: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-6">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 text-[#D84315]" aria-hidden />
        <div>
          <h3 className="font-medium text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">{text}</p>
        </div>
      </div>
      <Link
        href={href}
        className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
      >
        {action}
      </Link>
    </div>
  );
}
