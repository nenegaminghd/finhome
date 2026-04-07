// ─── NextAuth Type Extensions ─────────────────────────────────────────────────

import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface User {
    id: string
    color: string
    householdId: string
    householdName: string
  }

  interface Session {
    user: {
      id: string
      name: string
      email: string
      color: string
      householdId: string
      householdName: string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    color: string
    householdId: string
    householdName: string
  }
}

// ─── Domain Types ─────────────────────────────────────────────────────────────

export type FrequencyType =
  | 'DAILY'
  | 'WEEKLY'
  | 'BIWEEKLY'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'ANNUAL'
  | 'ONE_TIME'

export type CategoryGroupType = 'INCOME' | 'NEED' | 'WANT' | 'LIFESTYLE' | 'SAVINGS'

export type DebtType =
  | 'CREDIT_CARD'
  | 'STUDENT_LOAN'
  | 'MORTGAGE'
  | 'AUTO_LOAN'
  | 'PERSONAL_LOAN'
  | 'MEDICAL'
  | 'OTHER'

export type AssetType =
  | 'CASH'
  | 'CHECKING'
  | 'SAVINGS'
  | 'INVESTMENT'
  | 'RETIREMENT'
  | 'REAL_ESTATE'
  | 'VEHICLE'
  | 'OTHER'

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

// ─── Dashboard Types ──────────────────────────────────────────────────────────

export interface DashboardData {
  netWorth: number
  totalAssets: number
  totalLiabilities: number
  cashAvailable: number
  monthlyIncome: number
  monthlyExpenses: number
  savingsRate: number
  totalDebt: number
  healthScore: number
  healthScoreBreakdown: {
    savingsRate: { value: number; score: number; label: string; weight: number; description: string }
    debtToIncome: { value: number; score: number; label: string; weight: number; description: string }
    emergencyFund: { value: number; score: number; label: string; weight: number; description: string }
    budgetAdherence: { value: number; score: number; label: string; weight: number; description: string }
  }
  upcomingBills: UpcomingBill[]
  recentExpenses: RecentExpense[]
  monthlyTrend: MonthlyTrend[]
  budgetOverview: BudgetOverviewItem[]
  savingsGoalsPreview: SavingsGoalPreview[]
  insights: Insight[]
}

export interface UpcomingBill {
  id: string
  name: string
  amount: number
  dueDay: number
  daysUntilDue: number
  isAutoPay: boolean
  isPaid: boolean
  category: string
}

export interface RecentExpense {
  id: string
  description: string
  amount: number
  date: string
  categoryName: string
  categoryColor: string
  categoryIcon: string
  userName: string
  userColor: string
}

export interface MonthlyTrend {
  month: string
  yearMonth: string  // 'YYYY-MM' e.g. '2025-11'
  income: number
  expenses: number
  savings: number
}

export interface BudgetOverviewItem {
  categoryId: string
  categoryName: string
  categoryColor: string
  categoryIcon: string
  budgeted: number
  spent: number
  percentage: number
}

export interface SavingsGoalPreview {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  percentage: number
  icon: string
  color: string
  targetDate?: string
}

export interface Insight {
  id: string
  type: 'positive' | 'warning' | 'negative' | 'info'
  title: string
  description: string
  icon: string
}

// ─── Form Types ───────────────────────────────────────────────────────────────

export interface ExpenseFormData {
  description: string
  amount: number
  date: Date
  categoryId: string
  isRecurring: boolean
  frequency?: FrequencyType
  notes?: string
}

export interface IncomeFormData {
  source: string
  description?: string
  amount: number
  frequency: FrequencyType
  startDate: Date
  endDate?: Date
}

export interface DebtFormData {
  name: string
  type: DebtType
  balance: number
  originalBalance: number
  interestRate: number
  minPayment: number
  dueDay?: number
}

export interface SavingsGoalFormData {
  name: string
  targetAmount: number
  targetDate?: Date
  icon: string
  color: string
}

export interface BillFormData {
  name: string
  amount: number
  dueDay: number
  category: string
  isAutoPay: boolean
}
