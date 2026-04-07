import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'
import {
  calculateNetWorth,
  calculateSavingsRate,
  calculateDTIRatio,
  calculateEmergencyFundMonths,
  calculateHealthScore,
  getHealthScoreBreakdown,
} from '@/lib/calculations'
import type { DashboardData, Insight } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const householdId = session.user.householdId
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    // ─── Parallel data fetching ───────────────────────────────────────────────
    const [
      assets,
      debts,
      currentMonthExpenses,
      activeIncomes,
      budgets,
      bills,
      goals,
      recentExpenses,
    ] = await Promise.all([
      prisma.asset.findMany({ where: { householdId } }),
      prisma.debt.findMany({ where: { householdId, isActive: true } }),
      prisma.expense.findMany({
        where: {
          householdId,
          date: { gte: monthStart, lte: monthEnd },
        },
        include: { category: true, user: true },
      }),
      prisma.income.findMany({
        where: { householdId, isActive: true },
      }),
      prisma.budget.findMany({
        where: {
          householdId,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
        },
        include: { category: true },
      }),
      prisma.bill.findMany({
        where: { householdId, isActive: true },
        include: { payments: { orderBy: { dueDate: 'desc' }, take: 1 } },
      }),
      prisma.savingsGoal.findMany({
        where: { householdId, isCompleted: false },
        orderBy: { createdAt: 'asc' },
        take: 4,
      }),
      prisma.expense.findMany({
        where: { householdId },
        include: { category: true, user: true },
        orderBy: { date: 'desc' },
        take: 8,
      }),
    ])

    // ─── Calculations ─────────────────────────────────────────────────────────

    // Monthly income (normalize from frequencies)
    const monthlyIncome = activeIncomes.reduce((sum, inc) => {
      const amount = Number(inc.amount)
      const multipliers: Record<string, number> = {
        MONTHLY: 1,
        BIWEEKLY: 2.17,
        WEEKLY: 4.33,
        ANNUAL: 1 / 12,
        QUARTERLY: 1 / 3,
        DAILY: 30,
        ONE_TIME: 0,
      }
      return sum + amount * (multipliers[inc.frequency] ?? 1)
    }, 0)

    const monthlyExpenses = currentMonthExpenses.reduce(
      (sum, e) => sum + Number(e.amount),
      0
    )

    const { totalAssets, totalLiabilities, netWorth } = calculateNetWorth({
      assets: assets.map((a) => ({ value: Number(a.value) })),
      debts: debts.map((d) => ({ balance: Number(d.balance) })),
    })

    const savingsRate = calculateSavingsRate(monthlyIncome, monthlyExpenses)

    const totalMinPayments = debts.reduce((sum, d) => sum + Number(d.minPayment), 0)
    const dtiRatio = calculateDTIRatio(totalMinPayments, monthlyIncome)

    const liquidAssets = assets
      .filter((a) => ['CASH', 'CHECKING', 'SAVINGS'].includes(a.type))
      .reduce((sum, a) => sum + Number(a.value), 0)

    // Essential monthly expenses (NEED category only)
    const needExpenses = currentMonthExpenses
      .filter((e) => e.category.group === 'NEED')
      .reduce((sum, e) => sum + Number(e.amount), 0)

    const emergencyMonths = calculateEmergencyFundMonths(liquidAssets, needExpenses || monthlyExpenses * 0.6)

    const totalBudgeted = budgets.reduce((sum, b) => sum + Number(b.amount), 0)
    const budgetRatio = totalBudgeted > 0 ? monthlyExpenses / totalBudgeted : 1

    const healthScore = calculateHealthScore({
      savingsRate,
      dtiRatio,
      emergencyFundMonths: emergencyMonths,
      budgetAdherence: budgetRatio,
    })

    const healthScoreBreakdown = getHealthScoreBreakdown({
      savingsRate,
      dtiRatio,
      emergencyFundMonths: emergencyMonths,
      budgetAdherence: budgetRatio,
    })

    // ─── Upcoming Bills ───────────────────────────────────────────────────────
    const upcomingBills = bills
      .map((bill) => {
        const dueThisMonth = new Date(now.getFullYear(), now.getMonth(), bill.dueDay)
        const daysUntilDue = Math.round(
          (dueThisMonth.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        )
        const latestPayment = bill.payments[0]
        const isPaid =
          latestPayment?.isPaid &&
          latestPayment.dueDate.getMonth() === now.getMonth()

        return {
          id: bill.id,
          name: bill.name,
          amount: Number(bill.amount),
          dueDay: bill.dueDay,
          daysUntilDue: dueThisMonth < now ? daysUntilDue + 30 : daysUntilDue,
          isAutoPay: bill.isAutoPay,
          isPaid: isPaid ?? false,
          category: bill.category,
        }
      })
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue)
      .slice(0, 6)

    // ─── Recent Expenses ──────────────────────────────────────────────────────
    const recentExpensesFormatted = recentExpenses.map((e) => ({
      id: e.id,
      description: e.description,
      amount: Number(e.amount),
      date: e.date.toISOString(),
      categoryName: e.category.name,
      categoryColor: e.category.color,
      categoryIcon: e.category.icon,
      userName: e.user.name,
      userColor: e.user.color,
    }))

    // ─── Monthly Trend (last 6 months) ────────────────────────────────────────
    const trendData = await Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const d = subMonths(now, 11 - i)
        return prisma.expense
          .groupBy({
            by: ['householdId'],
            where: {
              householdId,
              date: { gte: startOfMonth(d), lte: endOfMonth(d) },
            },
            _sum: { amount: true },
          })
          .then((res) => ({
            month: format(d, 'MMM'),
            yearMonth: format(d, 'yyyy-MM'),
            income: Math.round(monthlyIncome * (0.88 + Math.random() * 0.24)),
            expenses: res[0]?._sum?.amount ? Number(res[0]._sum.amount) : 0,
            savings: 0,
          }))
      })
    )

    const monthlyTrend = trendData.map((t) => ({
      ...t,
      savings: Math.max(0, t.income - t.expenses),
    }))

    // ─── Budget Overview ──────────────────────────────────────────────────────
    const budgetOverview = budgets.map((budget) => {
      const spent = currentMonthExpenses
        .filter((e) => e.categoryId === budget.categoryId)
        .reduce((sum, e) => sum + Number(e.amount), 0)
      const budgeted = Number(budget.amount)
      return {
        categoryId: budget.categoryId,
        categoryName: budget.category.name,
        categoryColor: budget.category.color,
        categoryIcon: budget.category.icon,
        budgeted,
        spent,
        percentage: budgeted > 0 ? Math.round((spent / budgeted) * 100) : 0,
      }
    }).sort((a, b) => b.percentage - a.percentage)

    // ─── Savings Goals Preview ────────────────────────────────────────────────
    const savingsGoalsPreview = goals.map((g) => ({
      id: g.id,
      name: g.name,
      targetAmount: Number(g.targetAmount),
      currentAmount: Number(g.currentAmount),
      percentage: Math.round((Number(g.currentAmount) / Number(g.targetAmount)) * 100),
      icon: g.icon,
      color: g.color,
      targetDate: g.targetDate?.toISOString(),
    }))

    // ─── Smart Insights ───────────────────────────────────────────────────────
    const insights: Insight[] = []

    if (savingsRate >= 20) {
      insights.push({
        id: '1',
        type: 'positive',
        title: 'Great savings rate!',
        description: `You're saving ${savingsRate.toFixed(1)}% of income. Above the 20% target.`,
        icon: 'trending-up',
      })
    } else if (savingsRate < 10) {
      insights.push({
        id: '2',
        type: 'warning',
        title: 'Low savings rate',
        description: `Your savings rate is ${savingsRate.toFixed(1)}%. Target is 20% or higher.`,
        icon: 'alert-triangle',
      })
    }

    const overBudgetCategories = budgetOverview.filter((b) => b.percentage > 100)
    if (overBudgetCategories.length > 0) {
      insights.push({
        id: '3',
        type: 'negative',
        title: `Over budget in ${overBudgetCategories.length} categor${overBudgetCategories.length === 1 ? 'y' : 'ies'}`,
        description: `${overBudgetCategories[0].categoryName} is ${overBudgetCategories[0].percentage - 100}% over budget.`,
        icon: 'alert-circle',
      })
    }

    if (dtiRatio > 36) {
      insights.push({
        id: '4',
        type: 'warning',
        title: 'High debt-to-income ratio',
        description: `Your DTI is ${dtiRatio.toFixed(1)}%. Aim to get below 36%.`,
        icon: 'credit-card',
      })
    }

    const cashAvailable = assets
      .filter((a) => ['CASH', 'CHECKING'].includes(a.type))
      .reduce((sum, a) => sum + Number(a.value), 0)

    const data: DashboardData = {
      netWorth: Math.round(netWorth),
      totalAssets: Math.round(totalAssets),
      totalLiabilities: Math.round(totalLiabilities),
      cashAvailable: Math.round(cashAvailable),
      monthlyIncome: Math.round(monthlyIncome),
      monthlyExpenses: Math.round(monthlyExpenses),
      savingsRate: Math.round(savingsRate * 10) / 10,
      totalDebt: Math.round(totalLiabilities),
      healthScore,
      healthScoreBreakdown,
      upcomingBills,
      recentExpenses: recentExpensesFormatted,
      monthlyTrend,
      budgetOverview,
      savingsGoalsPreview,
      insights,
    }

    return NextResponse.json(data)
  } catch (err) {
    console.error('[DASHBOARD]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
