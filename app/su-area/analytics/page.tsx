import StaffOverview from "../../components/staff/StaffOverview";

export default function SuAnalyticsPage() {
  return (
    <StaffOverview area="/su-area" title="Analytics (last 30 days)" days={30} />
  );
}
