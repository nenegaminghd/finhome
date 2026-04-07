'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import { toast } from 'sonner'
import { Plus, Trash2, ChevronDown, Search, Filter } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

// ── Month range helpers ──────────────────────────────────────────────────────
function buildMonthOptions() {
  const opts = []
  for (let i = 0; i < 12; i++) {
    const d = subMonths(new Date(), i)
    opts.push({ value: format(d, 'yyyy-MM'), label: format(d, 'MMMM yyyy') })
  }
  return opts
}

const MONTH_OPTIONS = buildMonthOptions()

// ── Form schema ──────────────────────────────────────────────────────────────
const schema = z.object({
  description: z.string().min(1, 'Required'),
  amount: z
    .string()
    .min(1)
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be > 0'),
  categoryId: z.string().min(1, 'Select a category'),
  date: z.string().min(1, 'Required'),
})
type FormData = z.infer<typeof schema>

// ── Category color map (fallback) ────────────────────────────────────────────
const GROUP_COLORS: Record<string, string> = {
  HOUSING: 'bg-blue-500',
  FOOD: 'bg-orange-500',
  TRANSPORT: 'bg-amber-500',
  HEALTH: 'bg-green-500',
  UTILITIES: 'bg-cyan-500',
  ENTERTAINMENT: 'bg-purple-500',
  PERSONAL: 'bg-pink-500',
  SAVINGS: 'bg-emerald-500',
  OTHER: 'bg-gray-500',
}

export default function ExpensesPage() {
  const qc = useQueryClient()
  const [selectedMonth, setSelectedMonth] = useState(MONTH_OPTIONS[0].value)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  // ── Data fetching ──────────────────────────────────────────────────────────
  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['expenses', selectedMonth],
    queryFn: async () => {
      const [year, month] = selectedMonth.split('-').map(Number)
      const start = format(startOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd')
      const end = format(endOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd')
      const res = await axios.get(`/api/expenses?start=${start}&end=${end}`)
      return res.data
    },
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => axios.get('/api/categories').then((r) => r.data),
  })

  // ── Mutations ──────────────────────────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/api/expenses/${id}`),
    onSuccess: () => {
      toast.success('Expense deleted')
      qc.invalidateQueries({ queryKey: ['expenses'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: () => toast.error('Failed to delete'),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { date: format(new Date(), 'yyyy-MM-dd') },
  })

  const addMutation = useMutation({
    mutationFn: (d: FormData) =>
      axios.post('/api/expenses', {
        description: d.description,
        amount: parseFloat(d.amount),
        categoryId: d.categoryId,
        date: new Date(d.date).toISOString(),
      }),
    onSuccess: () => {
      toast.success('Expense added!')
      qc.invalidateQueries({ queryKey: ['expenses'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      reset()
      setAddOpen(false)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  // ── Derived ────────────────────────────────────────────────────────────────
  const expenseCategories = categories
    .filter((c: any) => c.group !== 'INCOME')
    .map((c: any) => ({ value: c.id, label: c.name }))

  const categoryFilterOpts = [
    { value: '', label: 'All categories' },
    ...expenseCategories,
  ]

  const filtered = expenses.filter((e: any) => {
    const matchSearch =
      !search || e.description.toLowerCase().includes(search.toLowerCase())
    const matchCat = !selectedCategory || e.categoryId === selectedCategory
    return matchSearch && matchCat
  })

  const total = filtered.reduce((s: number, e: any) => s + Number(e.amount), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Expenses</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Track and manage your household spending
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="self-start sm:self-auto">
          <Plus className="h-4 w-4 mr-1.5" /> Add Expense
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:items-center">
        <div className="flex gap-2 flex-1">
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="appearance-none rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-2 pr-8 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {MONTH_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-4 w-4 text-gray-400" />
          </div>

          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-lg border border-[#1F2937] bg-[#111827] pl-9 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <div className="relative flex-1 sm:flex-none">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full appearance-none rounded-lg border border-[#1F2937] bg-[#111827] px-3 py-2 pr-8 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {categoryFilterOpts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-4 w-4 text-gray-400" />
          </div>

          <div className="text-sm text-gray-400 whitespace-nowrap">
            <span className="font-semibold text-red-400">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Desktop Table / Mobile Card List */}
      <div className="rounded-2xl border border-[#1F2937] bg-[#111827] overflow-hidden">
        {/* Desktop table — hidden on mobile */}
        <table className="hidden sm:table w-full text-sm">
          <thead>
            <tr className="border-b border-[#1F2937] text-gray-400 text-xs uppercase">
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-left font-medium">Category</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <tr key={i} className="border-b border-[#1F2937]">
                  {[...Array(5)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 rounded bg-[#1F2937] animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                  No expenses found
                </td>
              </tr>
            ) : (
              <AnimatePresence initial={false}>
                {filtered.map((expense: any) => (
                  <motion.tr
                    key={expense.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-b border-[#1F2937] hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3 text-gray-400">
                      {format(parseISO(expense.date), 'MMM d')}
                    </td>
                    <td className="px-4 py-3 text-white font-medium">
                      {expense.description}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full text-white font-medium ${GROUP_COLORS[expense.category?.group] ?? 'bg-gray-600'}`}
                      >
                        {expense.category?.name ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-red-400">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteMutation.mutate(expense.id)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>

        {/* Mobile card list — visible only on mobile */}
        <div className="sm:hidden divide-y divide-[#1F2937]">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 animate-pulse">
                <div className="h-8 w-8 rounded-lg bg-[#1F2937] flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-32 rounded bg-[#1F2937]" />
                  <div className="h-3 w-20 rounded bg-[#1F2937]" />
                </div>
                <div className="h-4 w-16 rounded bg-[#1F2937]" />
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="px-4 py-12 text-center text-gray-500 text-sm">
              No expenses found
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {filtered.map((expense: any) => (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <div
                    className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-white text-xs font-bold ${GROUP_COLORS[expense.category?.group] ?? 'bg-gray-600'}`}
                  >
                    {(expense.category?.name ?? '?').charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{expense.description}</p>
                    <p className="text-xs text-gray-500">
                      {expense.category?.name ?? '—'} · {format(parseISO(expense.date), 'MMM d')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm font-semibold text-red-400">
                      {formatCurrency(expense.amount)}
                    </span>
                    <button
                      onClick={() => deleteMutation.mutate(expense.id)}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Add Expense Dialog */}
      <Dialog
        open={addOpen}
        onClose={() => { setAddOpen(false); reset() }}
        title="Add Expense"
        description="Record a new expense"
        size="sm"
      >
        <form onSubmit={handleSubmit((d) => addMutation.mutate(d))} className="space-y-4">
          <Input label="Description" placeholder="e.g. Grocery run..." error={errors.description?.message} {...register('description')} />
          <Input label="Amount" type="number" step="0.01" placeholder="0.00" prefix="$" error={errors.amount?.message} {...register('amount')} />
          <Select label="Category" options={expenseCategories} placeholder="Select category..." error={errors.categoryId?.message} {...register('categoryId')} />
          <Input label="Date" type="date" error={errors.date?.message} {...register('date')} />
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setAddOpen(false); reset() }}>Cancel</Button>
            <Button type="submit" loading={addMutation.isPending}>Add Expense</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
