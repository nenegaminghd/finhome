'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, parseISO, differenceInDays, addMonths } from 'date-fns'
import { toast } from 'sonner'
import { Plus, Zap, AlertTriangle, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { formatCurrency } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const FREQ_OPTIONS = [
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'ANNUAL', label: 'Annually' },
  { value: 'BIWEEKLY', label: 'Bi-weekly' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'ONE_TIME', label: 'One-time' },
]

const schema = z.object({
  name: z.string().min(1, 'Required'),
  amount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be > 0'),
  dueDate: z.string().min(1, 'Required'),
  frequency: z.string().min(1),
  isAutoPay: z.boolean().optional(),
})
type FormData = z.infer<typeof schema>

function urgencyColor(dueDate: string | null | undefined) {
  if (!dueDate) return 'text-gray-400 bg-[#1F2937]'
  const days = differenceInDays(parseISO(dueDate), new Date())
  if (days < 0) return 'text-red-400 bg-red-400/10'
  if (days <= 3) return 'text-amber-400 bg-amber-400/10'
  return 'text-gray-400 bg-[#1F2937]'
}

function urgencyLabel(dueDate: string | null | undefined) {
  if (!dueDate) return 'No date'
  const days = differenceInDays(parseISO(dueDate), new Date())
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days <= 7) return `${days}d left`
  return format(parseISO(dueDate), 'MMM d')
}

export default function BillsPage() {
  const qc = useQueryClient()
  const [addOpen, setAddOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'overdue'>('all')

  const { data: bills = [], isLoading } = useQuery({
    queryKey: ['bills'],
    queryFn: () => axios.get('/api/bills').then((r) => r.data),
  })

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { frequency: 'MONTHLY', isAutoPay: false, dueDate: format(new Date(), 'yyyy-MM-dd') },
  })

  const addMutation = useMutation({
    mutationFn: (d: FormData) =>
      axios.post('/api/bills', {
        name: d.name,
        amount: parseFloat(d.amount),
        dueDate: new Date(d.dueDate).toISOString(),
        frequency: d.frequency,
        isAutoPay: !!d.isAutoPay,
      }),
    onSuccess: () => {
      toast.success('Bill added!')
      qc.invalidateQueries({ queryKey: ['bills'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      form.reset()
      setAddOpen(false)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  const filtered = bills.filter((b: any) => {
    if (!b.dueDate) return filter === 'all'
    if (filter === 'overdue') return differenceInDays(parseISO(b.dueDate), new Date()) < 0
    if (filter === 'upcoming') {
      const days = differenceInDays(parseISO(b.dueDate), new Date())
      return days >= 0 && days <= 7
    }
    return true
  })

  const totalMonthly = bills
    .filter((b: any) => b.frequency === 'MONTHLY')
    .reduce((s: number, b: any) => s + Number(b.amount), 0)

  const overdueCount = bills.filter((b: any) => b.dueDate && differenceInDays(parseISO(b.dueDate), new Date()) < 0).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Bills</h1>
          <p className="text-sm text-gray-400 mt-0.5">Never miss a payment</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Bill
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="text-xs text-gray-400">Monthly Bills</p>
          <p className="text-2xl font-bold text-white mt-1">{formatCurrency(totalMonthly)}</p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="text-xs text-gray-400">Total Bills</p>
          <p className="text-2xl font-bold text-white mt-1">{bills.length}</p>
        </div>
        <div className={`rounded-2xl border p-5 ${overdueCount > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-[#1F2937] bg-[#111827]'}`}>
          <p className="text-xs text-gray-400">Overdue</p>
          <p className={`text-2xl font-bold mt-1 ${overdueCount > 0 ? 'text-red-400' : 'text-white'}`}>{overdueCount}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'upcoming', 'overdue'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-indigo-500 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Bill list */}
      <div className="space-y-3">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-[#111827] animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-10 text-center text-gray-500">
            No bills in this filter
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filtered.map((bill: any) => {
              const uc = urgencyColor(bill.dueDate)
              const ul = urgencyLabel(bill.dueDate)
              return (
                <motion.div
                  key={bill.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-4 rounded-2xl border border-[#1F2937] bg-[#111827] px-5 py-3.5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white truncate">{bill.name}</p>
                      {bill.isAutoPay && (
                        <span className="flex items-center gap-1 text-xs text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded-full">
                          <Zap className="h-3 w-3" /> Auto
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 capitalize">{bill.frequency?.toLowerCase()}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${uc}`}>
                    {ul}
                  </span>
                  <p className="font-semibold text-white w-20 text-right">{formatCurrency(bill.amount)}</p>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); form.reset() }} title="Add Bill" size="sm">
        <form onSubmit={form.handleSubmit((d) => addMutation.mutate(d))} className="space-y-4">
          <Input label="Bill Name" placeholder="e.g. Netflix, Electricity..." error={form.formState.errors.name?.message} {...form.register('name')} />
          <Input label="Amount" type="number" step="0.01" prefix="$" error={form.formState.errors.amount?.message} {...form.register('amount')} />
          <Select label="Frequency" options={FREQ_OPTIONS} error={form.formState.errors.frequency?.message} {...form.register('frequency')} />
          <Input label="Due Date" type="date" error={form.formState.errors.dueDate?.message} {...form.register('dueDate')} />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="rounded border-[#1F2937] bg-[#0B0F1A] text-indigo-500 focus:ring-indigo-500" {...form.register('isAutoPay')} />
            <span className="text-sm text-gray-300">Auto-pay enabled</span>
          </label>
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setAddOpen(false); form.reset() }}>Cancel</Button>
            <Button type="submit" loading={addMutation.isPending}>Add Bill</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
