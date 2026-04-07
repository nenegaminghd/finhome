import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns'

// ─── Class Utilities ──────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Currency Formatting ──────────────────────────────────────────────────────

export function formatCurrency(
  amount: number | string,
  options?: { compact?: boolean; showSign?: boolean; currency?: string }
): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  const currency = options?.currency ?? 'USD'

  if (options?.compact && Math.abs(num) >= 1000) {
    const sign = options?.showSign && num > 0 ? '+' : ''
    if (Math.abs(num) >= 1_000_000) {
      return `${sign}$${(num / 1_000_000).toFixed(1)}M`
    }
    if (Math.abs(num) >= 1_000) {
      return `${sign}$${(num / 1_000).toFixed(1)}K`
    }
  }

  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(num))

  const sign = options?.showSign && num > 0 ? '+' : num < 0 ? '-' : ''
  return `${sign}${formatted}`
}

export function formatPercent(value: number, decimalPlaces = 1): string {
  return `${value.toFixed(decimalPlaces)}%`
}

// ─── Date Utilities ───────────────────────────────────────────────────────────

export function formatDate(date: Date | string, fmt = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, fmt)
}

export function formatRelativeDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return formatDistanceToNow(d, { addSuffix: true })
}

export function getMonthName(month: number): string {
  return new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })
}

export function getCurrentMonthYear() {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

// ─── Number Utilities ─────────────────────────────────────────────────────────

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function percentage(value: number, total: number): number {
  if (total === 0) return 0
  return clamp((value / total) * 100, 0, 100)
}

// ─── Color Utilities ──────────────────────────────────────────────────────────

export function getProgressColor(pct: number): string {
  if (pct >= 90) return 'text-red-400'
  if (pct >= 75) return 'text-amber-400'
  return 'text-emerald-400'
}

export function getProgressBarColor(pct: number): string {
  if (pct >= 90) return 'bg-red-500'
  if (pct >= 75) return 'bg-amber-500'
  return 'bg-emerald-500'
}

export function getHealthScoreColor(score: number): string {
  if (score >= 80) return '#10b981'
  if (score >= 60) return '#f59e0b'
  if (score >= 40) return '#f97316'
  return '#ef4444'
}

export function getHealthScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent'
  if (score >= 65) return 'Good'
  if (score >= 50) return 'Fair'
  if (score >= 35) return 'Needs Work'
  return 'Critical'
}

// ─── Debt Utilities ───────────────────────────────────────────────────────────

export function calcPayoffMonths(balance: number, rate: number, payment: number): number {
  if (balance <= 0 || payment <= 0) return 0
  const monthlyRate = rate / 100 / 12
  if (monthlyRate === 0) return Math.ceil(balance / payment)
  if (payment <= balance * monthlyRate) return Infinity
  return Math.ceil(-Math.log(1 - (balance * monthlyRate) / payment) / Math.log(1 + monthlyRate))
}

export function calcMinimumPayment(balance: number, rate: number): number {
  const monthlyRate = rate / 100 / 12
  return Math.max(25, balance * (monthlyRate + 0.01))
}

export function getDebtTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    CREDIT_CARD: 'Credit Card',
    STUDENT_LOAN: 'Student Loan',
    MORTGAGE: 'Mortgage',
    AUTO_LOAN: 'Auto Loan',
    PERSONAL_LOAN: 'Personal Loan',
    MEDICAL: 'Medical',
    OTHER: 'Other',
  }
  return labels[type] ?? type
}

// ─── Category Utilities ───────────────────────────────────────────────────────

export function getCategoryGroupColor(group: string): string {
  const colors: Record<string, string> = {
    INCOME: '#10b981',
    NEED: '#3b82f6',
    WANT: '#f97316',
    LIFESTYLE: '#a78bfa',
    SAVINGS: '#06b6d4',
  }
  return colors[group] ?? '#6366f1'
}

export function getCategoryGroupLabel(group: string): string {
  const labels: Record<string, string> = {
    INCOME: 'Income',
    NEED: 'Needs',
    WANT: 'Wants',
    LIFESTYLE: 'Lifestyle',
    SAVINGS: 'Savings',
  }
  return labels[group] ?? group
}

// ─── Array Utilities ──────────────────────────────────────────────────────────

export function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce(
    (acc, item) => {
      const k = String(item[key])
      if (!acc[k]) acc[k] = []
      acc[k].push(item)
      return acc
    },
    {} as Record<string, T[]>
  )
}

export function sumBy<T>(arr: T[], key: keyof T): number {
  return arr.reduce((sum, item) => sum + Number(item[key]), 0)
}
