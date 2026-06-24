import { CreditsTable } from "@/features/admin/components/credits-table";
import { getAdminCreditsPageData } from "@/features/admin/server/dashboard";

export default async function AdminCreditsPage() {
  const { transactions, stats, topUsers } = await getAdminCreditsPageData();

  return <CreditsTable 
    transactions={transactions} 
    stats={stats} 
    topUsers={topUsers}
  />;
}
