'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { MOCK_DASHBOARD } from '@/lib/mock-data'
import { StatCard } from '@/components/dashboard/stat-card'
import { HealthScoreRing } from '@/components/dashboard/health-score-ring'
import { CashFlowChart } from '@/components/dashboard/cashflow-chart'
import { TransactionsCard } from '@/components/dashboard/transactions-card'
import { TopCategoriesCard } from '@/components/dashboard/top-categories-card'
import { UpcomingBillsCard } from '@/components/dashboard/upcoming-bills-card'
import { SavingsGoalsCard } from '@/components/dashboard/savings-goals-card'
import { InsightsBanner } from '@/components/dashboard/insights-banner'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendingUp, Wallet, CreditCard, PiggyBank } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-[#111827]" />
        ))}
      </div>
      <div className="h-12 rounded-2xl bg-[#111827]" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 h-72 rounded-2xl bg-[#111827]" />
        <div className="h-72 rounded-2xl bg-[#111827]" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-[#111827]" />
        ))}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => axios.get('/api/dashboard').then((r) => r.data),
    staleTime: 60_000,
    retry: 1,
  })

  // Fall back to mock data (useful before DB is seeded)
  const d = data ?? MOCK_DASHBOARD

  if (isLoading) return <DashboardSkeleton />

  const savingsRate = d.savingsRate ?? 0

  return (
    <div className="space-y-6">
      {/* Row 1: Stat Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Net Worth"
          value={formatCurrency(d.netWorth)}
          icon={<TrendingUp />}
          accentColor="#6366f1"
          trend={4.2}
          trendLabel="this quarter"
        />
        <StatCard
          title="Monthly Income"
          value={formatCurrency(d.monthlyIncome)}
          icon={<Wallet />}
          accentColor="#22c55e"
          subValue="vs last month"
        />
        <StatCard
          title="Month Expenses"
          value={formatCurrency(d.monthlyExpenses)}
          icon={<CreditCard />}
          accentColor="#ef4444"
          trend={d.monthlyIncome > 0 ? -(d.monthlyExpenses / d.monthlyIncome) * 10 : 0}
          trendLabel="of income"
        />
        <StatCard
          title="Savings Rate"
          value={`${Math.max(0, savingsRate)}%`}
          icon={<PiggyBank />}
          accentColor="#f59e0b"
          trend={savingsRate - 20}
          trendLabel="vs 20% target"
        />
      </div>

      {/* Row 2: Quick Actions */}
      <div className="flex items-center justify-between">
        <QuickActions />
      </div>

      {/* Row 3: Insights Banner */}
      {d.insights?.length > 0 && <InsightsBanner insights={d.insights} />}

      {/* Row 4: CashFlow Chart + Health Score */}
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <CashFlowChart data={d.monthlyTrend ?? []} />

        {/* Health Score Card */}
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6 flex flex-col items-center justify-center gap-4">
          <h3 className="text-sm font-medium text-gray-400 self-start">Financial Health</h3>
          <HealthScoreRing score={d.healthScore ?? 0} size={160} />
          <div className="w-full space-y-2.5 text-xs">
            {[
              {
                label: 'Savings Rate',
                pct: d.healthScoreBreakdown?.savingsRate?.score ?? 0,
                detail: `${(d.healthScoreBreakdown?.savingsRate?.value ?? d.savingsRate ?? 0).toFixed(1)}%`,
                color: '#22c55e',
              },
              {
                label: 'Debt-to-Income',
                pct: d.healthScoreBreakdown?.debtToIncome?.score ?? 0,
                detail: `${(d.healthScoreBreakdown?.debtToIncome?.value ?? 0).toFixed(1)}% DTI`,
                color: '#3b82f6',
              },
              {
                label: 'Emergency Fund',
                pct: d.healthScoreBreakdown?.emergencyFund?.score ?? 0,
                detail: `${(d.healthScoreBreakdown?.emergencyFund?.value ?? 0).toFixed(1)}mo`,
                color: '#f59e0b',
              },
            ].map(({ label, pct, detail, color }) => (
              <div key={label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-gray-500">{label}</span>
                  <span className="text-gray-400 font-medium numeric">{detail}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#1F2937] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 5: Transactions + Top Categories */}
      <div className="grid gap-4 md:grid-cols-2">
        <TransactionsCard transactions={d.recentExpenses ?? []} />
        <TopCategoriesCard categories={d.budgetOverview ?? []} />
      </div>

      {/* Row 6: Bills + Savings Goals */}
      <div className="grid gap-4 md:grid-cols-2">
        <UpcomingBillsCard bills={d.upcomingBills ?? []} />
        <SavingsGoalsCard goals={d.savingsGoalsPreview ?? []} />
      </div>
    </div>
  )
}
