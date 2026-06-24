import { AdminDashboard } from "@/features/admin/components/admin-dashboard";
import { getAdminDashboardData } from "@/features/admin/server/dashboard";

export default async function AdminPage() {
  const { stats, recentUsers, recentPayments } = await getAdminDashboardData();

  return <AdminDashboard stats={stats} recentUsers={recentUsers} recentPayments={recentPayments} />;
}
