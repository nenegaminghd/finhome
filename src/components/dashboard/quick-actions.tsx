'use client'

import { motion } from 'framer-motion'
import { Plus, ArrowRight } from 'lucide-react'
import { useQuickActions } from '@/store/zustand'

const ACTIONS = [
  {
    label: 'Add Expense',
    icon: '💸',
    key: 'expense' as const,
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    hover: 'hover:bg-red-500/15 hover:border-red-500/30',
    text: 'text-red-300',
  },
  {
    label: 'Add Income',
    icon: '💰',
    key: 'income' as const,
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    hover: 'hover:bg-emerald-500/15 hover:border-emerald-500/30',
    text: 'text-emerald-300',
  },
  {
    label: 'Pay Debt',
    icon: '💳',
    key: 'debt' as const,
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    hover: 'hover:bg-amber-500/15 hover:border-amber-500/30',
    text: 'text-amber-300',
  },
]

export function QuickActions() {
  const { openAddExpense, openAddIncome, openPayDebt } = useQuickActions()

  const handlers = {
    expense: openAddExpense,
    income: openAddIncome,
    debt: openPayDebt,
  }

  return (
    <div className="flex items-center gap-2">
      {ACTIONS.map((action, i) => (
        <motion.button
          key={action.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          onClick={handlers[action.key]}
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${action.bg} ${action.border} ${action.hover} ${action.text}`}
        >
          <span className="text-sm">{action.icon}</span>
          <span className="hidden sm:inline">{action.label}</span>
        </motion.button>
      ))}
    </div>
  )
}
