/**
 * Mock data for dashboard — mirrors real API shape,
 * used for Storybook / dev previews when the DB isn't seeded.
 */
import type { DashboardData } from '@/types'

export const MOCK_DASHBOARD: DashboardData = {
  netWorth: 140_100,
  totalAssets: 174_550,
  totalLiabilities: 34_450,
  cashAvailable: 8_400,
  monthlyIncome: 13_200,
  monthlyExpenses: 9_741,
  savingsRate: 26.2,
  totalDebt: 34_450,
  healthScore: 74,
  healthScoreBreakdown: {
    savingsRate: { label: 'Savings Rate', weight: 30, value: 26.2, score: 100, description: '26.2% of income saved' },
    debtToIncome: { label: 'Debt-to-Income', weight: 30, value: 22.1, score: 81, description: '22.1% DTI ratio' },
    emergencyFund: { label: 'Emergency Fund', weight: 25, value: 3.4, score: 78, description: '3.4 months covered' },
    budgetAdherence: { label: 'Budget Adherence', weight: 15, value: 88, score: 100, description: '88% of budget used' },
  },
  upcomingBills: [
    { id: '1', name: 'Rent', amount: 2200, dueDay: 1, daysUntilDue: 25, isAutoPay: false, isPaid: false, category: 'Housing' },
    { id: '2', name: 'Electric Bill', amount: 145, dueDay: 8, daysUntilDue: 2, isAutoPay: false, isPaid: false, category: 'Utilities' },
    { id: '3', name: 'Internet', amount: 80, dueDay: 8, daysUntilDue: 2, isAutoPay: true, isPaid: false, category: 'Utilities' },
    { id: '4', name: 'Car Insurance', amount: 220, dueDay: 10, daysUntilDue: 4, isAutoPay: true, isPaid: false, category: 'Insurance' },
    { id: '5', name: 'Netflix', amount: 18, dueDay: 15, daysUntilDue: 9, isAutoPay: true, isPaid: false, category: 'Subscriptions' },
    { id: '6', name: 'Spotify', amount: 11, dueDay: 15, daysUntilDue: 9, isAutoPay: true, isPaid: false, category: 'Subscriptions' },
  ],
  recentExpenses: [
    { id: 'e1', description: 'Whole Foods', amount: 94.20, date: '2026-04-05T18:00:00Z', categoryName: 'Groceries', categoryColor: '#10b981', categoryIcon: 'shopping-cart', userName: 'Sarah', userColor: '#6366f1' },
    { id: 'e2', description: 'Chez Paul Restaurant', amount: 87.50, date: '2026-04-04T20:30:00Z', categoryName: 'Dining Out', categoryColor: '#f97316', categoryIcon: 'utensils', userName: 'Sarah', userColor: '#6366f1' },
    { id: 'e3', description: 'Shell Gas Station', amount: 62.00, date: '2026-04-04T09:15:00Z', categoryName: 'Transportation', categoryColor: '#8b5cf6', categoryIcon: 'car', userName: 'Mike', userColor: '#06b6d4' },
    { id: 'e4', description: 'Amazon Prime', amount: 14.99, date: '2026-04-03T12:00:00Z', categoryName: 'Subscriptions', categoryColor: '#06b6d4', categoryIcon: 'refresh-cw', userName: 'Sarah', userColor: '#6366f1' },
    { id: 'e5', description: 'CVS Pharmacy', amount: 28.40, date: '2026-04-02T16:45:00Z', categoryName: 'Healthcare', categoryColor: '#ef4444', categoryIcon: 'heart', userName: 'Mike', userColor: '#06b6d4' },
    { id: 'e6', description: 'Target', amount: 142.80, date: '2026-04-01T14:20:00Z', categoryName: 'Shopping', categoryColor: '#a78bfa', categoryIcon: 'bag', userName: 'Sarah', userColor: '#6366f1' },
    { id: 'e7', description: 'Netflix', amount: 18.00, date: '2026-03-31T00:00:00Z', categoryName: 'Subscriptions', categoryColor: '#06b6d4', categoryIcon: 'refresh-cw', userName: 'Sarah', userColor: '#6366f1' },
    { id: 'e8', description: 'Equinox Gym', amount: 85.00, date: '2026-03-30T07:00:00Z', categoryName: 'Fitness', categoryColor: '#10b981', categoryIcon: 'activity', userName: 'Mike', userColor: '#06b6d4' },
  ],
  monthlyTrend: [
    { month: 'May', yearMonth: '2025-05', income: 12400, expenses: 9900, savings: 2500 },
    { month: 'Jun', yearMonth: '2025-06', income: 13200, expenses: 10100, savings: 3100 },
    { month: 'Jul', yearMonth: '2025-07', income: 13200, expenses: 11200, savings: 2000 },
    { month: 'Aug', yearMonth: '2025-08', income: 12900, expenses: 9600, savings: 3300 },
    { month: 'Sep', yearMonth: '2025-09', income: 13200, expenses: 10800, savings: 2400 },
    { month: 'Oct', yearMonth: '2025-10', income: 14100, expenses: 10300, savings: 3800 },
    { month: 'Nov', yearMonth: '2025-11', income: 12800, expenses: 10200, savings: 2600 },
    { month: 'Dec', yearMonth: '2025-12', income: 15400, expenses: 13100, savings: 2300 },
    { month: 'Jan', yearMonth: '2026-01', income: 13200, expenses: 9800, savings: 3400 },
    { month: 'Feb', yearMonth: '2026-02', income: 13200, expenses: 8900, savings: 4300 },
    { month: 'Mar', yearMonth: '2026-03', income: 14400, expenses: 10400, savings: 4000 },
    { month: 'Apr', yearMonth: '2026-04', income: 13200, expenses: 9741, savings: 3459 },
  ],
  budgetOverview: [
    { categoryId: 'c1', categoryName: 'Housing', categoryColor: '#3b82f6', categoryIcon: 'home', budgeted: 2300, spent: 2200, percentage: 96 },
    { categoryId: 'c2', categoryName: 'Groceries', categoryColor: '#10b981', categoryIcon: 'shopping-cart', budgeted: 400, spent: 362, percentage: 91 },
    { categoryId: 'c3', categoryName: 'Dining Out', categoryColor: '#f97316', categoryIcon: 'utensils', budgeted: 200, spent: 242, percentage: 121 },
    { categoryId: 'c4', categoryName: 'Transportation', categoryColor: '#8b5cf6', categoryIcon: 'car', budgeted: 150, spent: 95, percentage: 63 },
    { categoryId: 'c5', categoryName: 'Shopping', categoryColor: '#a78bfa', categoryIcon: 'bag', budgeted: 200, spent: 285, percentage: 143 },
    { categoryId: 'c6', categoryName: 'Subscriptions', categoryColor: '#06b6d4', categoryIcon: 'refresh-cw', budgeted: 60, spent: 44, percentage: 73 },
    { categoryId: 'c7', categoryName: 'Healthcare', categoryColor: '#ef4444', categoryIcon: 'heart', budgeted: 100, spent: 58, percentage: 58 },
    { categoryId: 'c8', categoryName: 'Fitness', categoryColor: '#10b981', categoryIcon: 'activity', budgeted: 80, spent: 85, percentage: 106 },
  ],
  savingsGoalsPreview: [
    { id: 'g1', name: 'Emergency Fund', targetAmount: 30000, currentAmount: 18500, percentage: 62, icon: 'umbrella', color: '#10b981', targetDate: undefined },
    { id: 'g2', name: 'Hawaii Vacation', targetAmount: 8000, currentAmount: 2400, percentage: 30, icon: 'plane', color: '#3b82f6', targetDate: '2027-06-01T00:00:00Z' },
    { id: 'g3', name: 'Home Down Payment', targetAmount: 80000, currentAmount: 31000, percentage: 39, icon: 'home', color: '#8b5cf6', targetDate: '2028-12-31T00:00:00Z' },
    { id: 'g4', name: 'New Laptop', targetAmount: 2500, currentAmount: 1800, percentage: 72, icon: 'laptop', color: '#f59e0b', targetDate: '2026-06-01T00:00:00Z' },
  ],
  insights: [
    { id: '1', type: 'positive', title: 'Great savings rate!', description: 'You saved 26.2% of income this month. Well above the 20% target.', icon: 'trending-up' },
    { id: '2', type: 'negative', title: 'Over budget in 3 categories', description: 'Dining Out, Shopping & Fitness exceeded their budgets this month.', icon: 'alert-circle' },
    { id: '3', type: 'info', title: 'Electric bill due in 2 days', description: '$145 due April 8. Set up AutoPay to never miss a payment.', icon: 'zap' },
  ],
}

export const MOCK_ACCOUNTS = [
  { id: 'a1', name: 'Chase Checking', type: 'CHECKING', value: 8400, institution: 'Chase', last4: '4821' },
  { id: 'a2', name: 'Ally HYSA', type: 'SAVINGS', value: 18500, institution: 'Ally', last4: '9934' },
  { id: 'a3', name: 'Chase Sapphire', type: 'CREDIT_CARD', value: -4850, institution: 'Chase', last4: '7712' },
  { id: 'a4', name: 'Fidelity Brokerage', type: 'INVESTMENT', value: 15200, institution: 'Fidelity', last4: null },
  { id: 'a5', name: "Sarah's 401(k)", type: 'RETIREMENT', value: 42000, institution: 'Fidelity', last4: null },
  { id: 'a6', name: "Mike's 401(k)", type: 'RETIREMENT', value: 38500, institution: 'Vanguard', last4: null },
]
