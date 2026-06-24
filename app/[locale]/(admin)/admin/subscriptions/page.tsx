import { SubscriptionsTable } from "@/features/admin/components/subscriptions-table";
import { getAdminSubscriptionsPageData } from "@/features/admin/server/dashboard";

export default async function AdminSubscriptionsPage() {
  const { subscriptions, stats } = await getAdminSubscriptionsPageData();

  return <SubscriptionsTable subscriptions={subscriptions} stats={stats} />;
}
