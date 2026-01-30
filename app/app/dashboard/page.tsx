// In den Komponenten befinden sich verschiedene Funktionen
// Die richtige Berechnung befindet sich im Backend und wird
// über die Hooks abgeholt

import { SetHeaderTitle } from "@/components/app/header-context";
import { DashboardSummaryCard } from "@/components/analytics/dashboard-summary-card";
import { LargestExpenseCard } from "@/components/analytics/largest-expense-card";
import { SpendingTrends } from "@/components/analytics/spending-trends";
import { CategorySpending } from "@/components/analytics/category-spending";
import { BudgetOverview } from "@/components/dashboard/budget-overview";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";

export default async function Dashboard() {
  return (
    <div className="p-1 space-y-4">
      <SetHeaderTitle title="Dashboard" />

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardSummaryCard />
        <LargestExpenseCard />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <SpendingTrends />
        <CategorySpending />
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 pb-8">
        <BudgetOverview />
        <RecentTransactions />
      </div>
    </div>
  );
}
