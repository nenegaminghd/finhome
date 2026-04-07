'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { Plus, Trash2, Edit2, TrendingUp } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { formatCurrency } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const FREQ_LABELS: Record<string, string> = {
  MONTHLY: 'Monthly',
  BIWEEKLY: 'Bi-weekly',
  WEEKLY: 'Weekly',
  ANNUAL: 'Annually',
  ONE_TIME: 'One-time',
}

const FREQ_MULTIPLIERS: Record<string, number> = {
  MONTHLY: 1,
  BIWEEKLY: 2.17,
  WEEKLY: 4.33,
  ANNUAL: 1 / 12,
  ONE_TIME: 0,
}

const FREQ_OPTIONS = Object.entries(FREQ_LABELS).map(([value, label]) => ({ value, label }))

const schema = z.object({
  source: z.string().min(1, 'Required'),
  amount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be > 0'),
  frequency: z.string().min(1),
  startDate: z.string().min(1, 'Required'),
})
type FormData = z.infer<typeof schema>

export default function IncomePage() {
  const qc = useQueryClient()
  const [addOpen, setAddOpen] = useState(false)

  const { data: incomes = [], isLoading } = useQuery({
    queryKey: ['income'],
    queryFn: () => axios.get('/api/income').then((r) => r.data),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { frequency: 'MONTHLY', startDate: format(new Date(), 'yyyy-MM-dd') },
  })

  const addMutation = useMutation({
    mutationFn: (d: FormData) =>
      axios.post('/api/income', {
        source: d.source,
        amount: parseFloat(d.amount),
        frequency: d.frequency,
        startDate: new Date(d.startDate).toISOString(),
      }),
    onSuccess: () => {
      toast.success('Income stream added!')
      qc.invalidateQueries({ queryKey: ['income'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      reset()
      setAddOpen(false)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/api/income/${id}`),
    onSuccess: () => {
      toast.success('Income stream removed')
      qc.invalidateQueries({ queryKey: ['income'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: () => toast.error('Failed to delete'),
  })

  const totalMonthly = incomes.reduce((sum: number, inc: any) => {
    const mult = FREQ_MULTIPLIERS[inc.frequency as string] ?? 1
    return sum + Number(inc.amount) * mult
  }, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Income</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your household income streams</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Income
        </Button>
      </div>

      {/* Monthly total card */}
      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20">
          <TrendingUp className="h-6 w-6 text-indigo-400" />
        </div>
        <div>
          <p className="text-sm text-gray-400">Total Monthly Income</p>
          <p className="text-3xl font-bold text-white">{formatCurrency(totalMonthly)}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-sm text-gray-400">Annual</p>
          <p className="text-xl font-semibold text-gray-200">{formatCurrency(totalMonthly * 12)}</p>
        </div>
      </div>

      {/* Income streams */}
      <div className="space-y-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-[#111827] animate-pulse" />
          ))
        ) : incomes.length === 0 ? (
          <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-12 text-center">
            <p className="text-gray-500">No income streams yet.</p>
            <Button className="mt-4" onClick={() => setAddOpen(true)}>Add your first income source</Button>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {incomes.map((inc: any) => {
              const monthly = Number(inc.amount) * (FREQ_MULTIPLIERS[inc.frequency] ?? 1)
              return (
                <motion.div
                  key={inc.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-4 rounded-2xl border border-[#1F2937] bg-[#111827] px-5 py-4"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10">
                    <TrendingUp className="h-5 w-5 text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{inc.source}</p>
                    <p className="text-xs text-gray-400">
                      Since {format(parseISO(inc.startDate), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right mr-4">
                    <p className="font-semibold text-green-400">{formatCurrency(inc.amount)}</p>
                    <p className="text-xs text-gray-400">{FREQ_LABELS[inc.frequency]}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-300">{formatCurrency(monthly)}<span className="text-gray-500 text-xs">/mo</span></p>
                  </div>
                  <button
                    onClick={() => deleteMutation.mutate(inc.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors ml-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add Dialog */}
      <Dialog
        open={addOpen}
        onClose={() => { setAddOpen(false); reset() }}
        title="Add Income Stream"
        description="Add a new recurring or one-time income source"
        size="sm"
      >
        <form onSubmit={handleSubmit((d) => addMutation.mutate(d))} className="space-y-4">
          <Input label="Source" placeholder="e.g. Salary, Freelance..." error={errors.source?.message} {...register('source')} />
          <Input label="Amount" type="number" step="0.01" placeholder="0.00" prefix="$" error={errors.amount?.message} {...register('amount')} />
          <Select label="Frequency" options={FREQ_OPTIONS} error={errors.frequency?.message} {...register('frequency')} />
          <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate')} />
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setAddOpen(false); reset() }}>Cancel</Button>
            <Button type="submit" loading={addMutation.isPending}>Add Income</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
