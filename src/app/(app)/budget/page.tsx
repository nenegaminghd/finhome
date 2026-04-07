'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, subMonths } from 'date-fns'
import { toast } from 'sonner'
import { ChevronDown, Target, AlertTriangle, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/lib/utils'

function buildMonthOptions() {
  return Array.from({ length: 12 }, (_, i) => {
    const d = subMonths(new Date(), i)
    return { value: format(d, 'yyyy-MM'), label: format(d, 'MMMM yyyy') }
  })
}

const MONTH_OPTIONS = buildMonthOptions()

export default function BudgetPage() {
  const qc = useQueryClient()
  const [selectedMonth, setSelectedMonth] = useState(MONTH_OPTIONS[0].value)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editAmount, setEditAmount] = useState('')

  const [year, month] = selectedMonth.split('-').map(Number)

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: ['budgets', selectedMonth],
    queryFn: () =>
      axios.get(`/api/budgets?month=${month}&year=${year}`).then((r) => r.data),
  })

  const upsertMutation = useMutation({
    mutationFn: ({ categoryId, amount }: { categoryId: string; amount: number }) =>
      axios.post('/api/budgets', { categoryId, amount, month, year }),
    onSuccess: () => {
      toast.success('Budget updated')
      qc.invalidateQueries({ queryKey: ['budgets'] })
      setEditingId(null)
    },
    onError: () => toast.error('Failed to update budget'),
  })

  const totalBudget = budgets.reduce((s: number, b: any) => s + Number(b.amount), 0)
  const totalSpent = budgets.reduce((s: number, b: any) => s + Number(b.spent ?? 0), 0)
  const overBudgetCount = budgets.filter((b: any) => Number(b.spent ?? 0) > Number(b.amount)).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Budget</h1>
          <p className="text-sm text-gray-400 mt-0.5">Set limits and track spending by category</p>
        </div>
        <div className="relative">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="appearance-none rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-2 pr-8 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {MONTH_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-4 w-4 text-gray-400" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Budget', value: formatCurrency(totalBudget), color: 'indigo' },
          { label: 'Total Spent', value: formatCurrency(totalSpent), color: totalSpent > totalBudget ? 'red' : 'green' },
          { label: 'Remaining', value: formatCurrency(Math.max(0, totalBudget - totalSpent)), color: 'amber' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className={`text-2xl font-bold text-${color}-400`}>{value}</p>
          </div>
        ))}
      </div>

      {overBudgetCount > 0 && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {overBudgetCount} {overBudgetCount === 1 ? 'category is' : 'categories are'} over budget this month
        </div>
      )}

      {/* Budget rows */}
      <div className="rounded-2xl border border-[#1F2937] bg-[#111827] overflow-hidden">
        <div className="border-b border-[#1F2937] px-5 py-3 flex items-center text-xs text-gray-400 uppercase font-medium">
          <span className="flex-1">Category</span>
          <span className="w-28 text-right">Spent</span>
          <span className="w-28 text-right">Budget</span>
          <span className="w-16 text-right">%</span>
          <span className="w-24 text-right">Actions</span>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 rounded-lg bg-[#1F2937] animate-pulse" />
            ))}
          </div>
        ) : budgets.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No budgets configured for this month
          </div>
        ) : (
          budgets.map((b: any) => {
            const spent = Number(b.spent ?? 0)
            const budgeted = Number(b.amount)
            const pct = budgeted > 0 ? Math.round((spent / budgeted) * 100) : 0
            const over = spent > budgeted
            const isEditing = editingId === b.id

            return (
              <div key={b.id} className="border-b border-[#1F2937] last:border-0 px-5 py-3 hover:bg-white/[0.02]">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex-1 font-medium text-white text-sm">
                    {b.category?.name ?? b.categoryId}
                  </span>
                  <span className={`w-28 text-right text-sm font-semibold ${over ? 'text-red-400' : 'text-gray-300'}`}>
                    {formatCurrency(spent)}
                  </span>
                  <span className="w-28 text-right text-sm text-gray-400">
                    {isEditing ? (
                      <input
                        type="number"
                        step="0.01"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-24 rounded border border-indigo-500 bg-[#0B0F1A] px-2 py-0.5 text-right text-white text-sm focus:outline-none"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            upsertMutation.mutate({ categoryId: b.categoryId, amount: parseFloat(editAmount) })
                          } else if (e.key === 'Escape') {
                            setEditingId(null)
                          }
                        }}
                      />
                    ) : (
                      formatCurrency(budgeted)
                    )}
                  </span>
                  <span className={`w-16 text-right text-sm font-medium ${pct > 100 ? 'text-red-400' : pct > 80 ? 'text-amber-400' : 'text-gray-400'}`}>
                    {pct}%
                  </span>
                  <span className="w-24 text-right">
                    {isEditing ? (
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={() => upsertMutation.mutate({ categoryId: b.categoryId, amount: parseFloat(editAmount) })}
                          className="text-xs text-green-400 hover:text-green-300 px-2"
                        >
                          Save
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:text-gray-300 px-2">
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingId(b.id); setEditAmount(budgeted.toString()) }}
                        className="text-xs text-indigo-400 hover:text-indigo-300 px-2"
                      >
                        Edit
                      </button>
                    )}
                  </span>
                </div>
                <div className="ml-0">
                  <div className="h-2 w-full rounded-full bg-[#1F2937] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, pct)}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className={`h-full rounded-full ${over ? 'bg-red-500' : pct > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                    />
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
