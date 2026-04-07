'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { Plus, CreditCard, TrendingDown, ChevronDown, Calendar } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const DEBT_TYPE_LABELS: Record<string, string> = {
  CREDIT_CARD: 'Credit Card',
  STUDENT_LOAN: 'Student Loan',
  MORTGAGE: 'Mortgage',
  AUTO_LOAN: 'Auto Loan',
  PERSONAL_LOAN: 'Personal Loan',
  MEDICAL: 'Medical',
  OTHER: 'Other',
}

const DEBT_TYPE_OPTIONS = Object.entries(DEBT_TYPE_LABELS).map(([value, label]) => ({ value, label }))

const DEBT_COLORS: Record<string, string> = {
  CREDIT_CARD: 'bg-red-500',
  STUDENT_LOAN: 'bg-blue-500',
  MORTGAGE: 'bg-indigo-500',
  AUTO_LOAN: 'bg-amber-500',
  PERSONAL_LOAN: 'bg-purple-500',
  MEDICAL: 'bg-green-500',
  OTHER: 'bg-gray-500',
}

const addSchema = z.object({
  name: z.string().min(1, 'Required'),
  type: z.string().min(1),
  balance: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0, 'Must be ≥ 0'),
  interestRate: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0, 'Must be ≥ 0'),
  minimumPayment: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0, 'Must be ≥ 0'),
})
type AddForm = z.infer<typeof addSchema>

const paySchema = z.object({
  amount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be > 0'),
  date: z.string().min(1, 'Required'),
})
type PayForm = z.infer<typeof paySchema>

export default function DebtsPage() {
  const qc = useQueryClient()
  const [addOpen, setAddOpen] = useState(false)
  const [payingDebt, setPayingDebt] = useState<any | null>(null)

  const { data: debts = [], isLoading } = useQuery({
    queryKey: ['debts'],
    queryFn: () => axios.get('/api/debts').then((r) => r.data),
  })

  const addForm = useForm<AddForm>({ resolver: zodResolver(addSchema), defaultValues: { type: 'CREDIT_CARD' } })
  const payForm = useForm<PayForm>({ resolver: zodResolver(paySchema), defaultValues: { date: format(new Date(), 'yyyy-MM-dd') } })

  const addMutation = useMutation({
    mutationFn: (d: AddForm) =>
      axios.post('/api/debts', {
        name: d.name,
        type: d.type,
        balance: parseFloat(d.balance),
        originalBalance: parseFloat(d.balance),
        interestRate: parseFloat(d.interestRate),
        minPayment: parseFloat(d.minimumPayment),
      }),
    onSuccess: () => {
      toast.success('Debt added')
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      addForm.reset()
      setAddOpen(false)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  const payMutation = useMutation({
    mutationFn: ({ id, amount, date }: { id: string; amount: number; date: string }) =>
      axios.post(`/api/debts/${id}/payment`, { amount, date: new Date(date).toISOString() }),
    onSuccess: () => {
      toast.success('Payment recorded!')
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      payForm.reset()
      setPayingDebt(null)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  const totalDebt = debts.reduce((s: number, d: any) => s + Number(d.balance), 0)
  const totalMinPayments = debts.reduce((s: number, d: any) => s + Number(d.minimumPayment), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Debts</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track and eliminate your debt</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="self-start sm:self-auto">
          <Plus className="h-4 w-4 mr-1.5" /> Add Debt
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="text-xs text-gray-400">Total Debt</p>
          <p className="text-2xl font-bold text-red-400 mt-1">{formatCurrency(totalDebt)}</p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
          <p className="text-xs text-gray-400">Monthly Minimums</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">{formatCurrency(totalMinPayments)}</p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5 col-span-2 sm:col-span-1">
          <p className="text-xs text-gray-400"># Accounts</p>
          <p className="text-2xl font-bold text-white mt-1">{debts.length}</p>
        </div>
      </div>

      {/* Debt cards */}
      <div className="space-y-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-[#111827] animate-pulse" />
          ))
        ) : debts.length === 0 ? (
          <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-12 text-center">
            <p className="text-gray-500 mb-4">No debts tracked. Great start!</p>
            <Button onClick={() => setAddOpen(true)}>Add a debt account</Button>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {(debts as any[]).sort((a, b) => Number(b.interestRate) - Number(a.interestRate)).map((debt) => {
              const balance = Number(debt.balance)
              const originalBalance = Number(debt.originalBalance ?? balance)
              const paidPct = originalBalance > 0 ? Math.max(0, Math.round(((originalBalance - balance) / originalBalance) * 100)) : 0

              return (
                <motion.div
                  key={debt.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${DEBT_COLORS[debt.type] ?? 'bg-gray-600'} bg-opacity-20`}>
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{debt.name}</p>
                        <p className="text-xs text-gray-400">{DEBT_TYPE_LABELS[debt.type] ?? debt.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-red-400">{formatCurrency(balance)}</p>
                      <p className="text-xs text-gray-400">{Number(debt.interestRate)}% APR</p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{paidPct}% paid off</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#1F2937]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${paidPct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full rounded-full bg-green-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400">
                      Min payment: <span className="text-gray-300 font-medium">{formatCurrency(debt.minPayment)}/mo</span>
                    </p>
                    <Button size="sm" onClick={() => { setPayingDebt(debt); payForm.reset({ date: format(new Date(), 'yyyy-MM-dd'), amount: String(debt.minPayment ?? '') }) }}>
                      Record Payment
                    </Button>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add Debt Dialog */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); addForm.reset() }} title="Add Debt" size="sm">
        <form onSubmit={addForm.handleSubmit((d) => addMutation.mutate(d))} className="space-y-4">
          <Input label="Account Name" placeholder="e.g. Visa Platinum" error={addForm.formState.errors.name?.message} {...addForm.register('name')} />
          <Select label="Type" options={DEBT_TYPE_OPTIONS} error={addForm.formState.errors.type?.message} {...addForm.register('type')} />
          <Input label="Current Balance" type="number" step="0.01" prefix="$" error={addForm.formState.errors.balance?.message} {...addForm.register('balance')} />
          <Input label="Interest Rate (APR)" type="number" step="0.01" suffix="%" error={addForm.formState.errors.interestRate?.message} {...addForm.register('interestRate')} />
          <Input label="Minimum Monthly Payment" type="number" step="0.01" prefix="$" error={addForm.formState.errors.minimumPayment?.message} {...addForm.register('minimumPayment')} />
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setAddOpen(false); addForm.reset() }}>Cancel</Button>
            <Button type="submit" loading={addMutation.isPending}>Add Debt</Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Pay Debt Dialog */}
      <Dialog open={!!payingDebt} onClose={() => { setPayingDebt(null); payForm.reset() }} title={`Record Payment — ${payingDebt?.name ?? ''}`} size="sm">
        <form onSubmit={payForm.handleSubmit((d) => payMutation.mutate({ id: payingDebt.id, amount: parseFloat(d.amount), date: d.date }))} className="space-y-4">
          <Input label="Payment Amount" type="number" step="0.01" prefix="$" error={payForm.formState.errors.amount?.message} {...payForm.register('amount')} />
          <Input label="Date" type="date" error={payForm.formState.errors.date?.message} {...payForm.register('date')} />
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setPayingDebt(null); payForm.reset() }}>Cancel</Button>
            <Button type="submit" loading={payMutation.isPending}>Record Payment</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
