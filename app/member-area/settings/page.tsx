import StaffSettings from "../../components/staff/StaffSettings";

/**
 * Member settings: the same real controls the staff areas use (profile link,
 * password change by email code, analytics/cookie choice), without payments.
 */
export default function SettingsPage() {
  return (
    <StaffSettings profileHref="/member-area/profile" showPayments={false} />
  );
}
