import type { CampaignStatus, SubscriberStatus } from "../../../lib/marketing-api";

const pill = "inline-flex rounded-full px-2 py-0.5 text-xs font-medium";

export function CampaignBadge({ status }: { status: CampaignStatus }) {
  const map: Record<CampaignStatus, [string, string]> = {
    DRAFT: ["Draft", "bg-gray-100 text-gray-700"],
    SENDING: ["Sending", "bg-amber-100 text-amber-800"],
    SENT: ["Sent", "bg-green-100 text-green-800"],
    CANCELLED: ["Stopped", "bg-red-100 text-red-700"],
  };
  const [label, cls] = map[status];
  return <span className={`${pill} ${cls}`}>{label}</span>;
}

export function SubscriberBadge({ status }: { status: SubscriberStatus }) {
  const map: Record<SubscriberStatus, [string, string]> = {
    SUBSCRIBED: ["Subscribed", "bg-green-100 text-green-800"],
    PENDING: ["Awaiting confirmation", "bg-amber-100 text-amber-800"],
    UNSUBSCRIBED: ["Unsubscribed", "bg-gray-100 text-gray-700"],
  };
  const [label, cls] = map[status];
  return <span className={`${pill} ${cls}`}>{label}</span>;
}
