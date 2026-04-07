'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, parseISO, differenceInDays } from 'date-fns'
import { toast } from 'sonner'
import { Plus, Target } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { formatCurrency } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const GOAL_EMOJIS: Record<string, string> = {
  Emergency: '🛡️', Vacation: '✈️', Home: '🏠', Car: '🚗',
  Education: '🎓', Wedding: '💍', Retirement: '👴', Other: '🎯',
}

function goalEmoji(name: string) {
  const key = Object.keys(GOAL_EMOJIS).find((k) => name.toLowerCase().includes(k.toLowerCase()))
  return key ? GOAL_EMOJIS[key] : '🎯'
}

const schema = z.object({
  name: z.string().min(1, 'Required'),
  targetAmount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be > 0'),
  currentAmount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0, 'Must be ≥ 0').optional(),
  targetDate: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const contribSchema = z.object({
  amount: z.string().refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Must be > 0'),
})
type ContribForm = z.infer<typeof contribSchema>

export default function SavingsPage() {
  const qc = useQueryClient()
  const [addOpen, setAddOpen] = useState(false)
  const [contributingGoal, setContributingGoal] = useState<any | null>(null)

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: () => axios.get('/api/goals').then((r) => r.data),
  })

  const form = useForm<FormData>({ resolver: zodResolver(schema) })
  const contribForm = useForm<ContribForm>({ resolver: zodResolver(contribSchema) })

  const addMutation = useMutation({
    mutationFn: (d: FormData) =>
      axios.post('/api/goals', {
        name: d.name,
        targetAmount: parseFloat(d.targetAmount),
        currentAmount: d.currentAmount ? parseFloat(d.currentAmount) : 0,
        targetDate: d.targetDate ? new Date(d.targetDate).toISOString() : undefined,
      }),
    onSuccess: () => {
      toast.success('Goal created!')
      qc.invalidateQueries({ queryKey: ['goals'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      form.reset()
      setAddOpen(false)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  const contribMutation = useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      axios.patch(`/api/goals/${id}`, { amount, date: new Date().toISOString() }),
    onSuccess: () => {
      toast.success('Contribution added!')
      qc.invalidateQueries({ queryKey: ['goals'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      contribForm.reset()
      setContributingGoal(null)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Error'),
  })

  const totalSaved = goals.reduce((s: number, g: any) => s + Number(g.currentAmount), 0)
  const totalTarget = goals.reduce((s: number, g: any) => s + Number(g.targetAmount), 0)
  const overallPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Savings</h1>
          <p className="text-sm text-gray-400 mt-0.5">Save towards what matters most</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" /> New Goal
        </Button>
      </div>

      {/* Overall Progress */}
      <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-xs text-gray-400">Total Saved</p>
            <p className="text-3xl font-bold text-white">{formatCurrency(totalSaved)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">of {formatCurrency(totalTarget)} target</p>
            <p className="text-lg font-semibold text-indigo-400">{overallPct}%</p>
          </div>
        </div>
        <div className="h-3 w-full rounded-full bg-[#1F2937]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
          />
        </div>
      </div>

      {/* Goal Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-[#111827] animate-pulse" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-12 text-center">
          <Target className="h-12 w-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">No goals yet. Start saving for something!</p>
          <Button onClick={() => setAddOpen(true)}>Create your first goal</Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {goals.map((goal: any) => {
              const current = Number(goal.currentAmount)
              const target = Number(goal.targetAmount)
              const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0
              const daysLeft = goal.targetDate
                ? differenceInDays(parseISO(goal.targetDate), new Date())
                : null

              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{goalEmoji(goal.name)}</span>
                      <div>
                        <p className="font-semibold text-white">{goal.name}</p>
                        {goal.targetDate && (
                          <p className="text-xs text-gray-400">
                            {daysLeft != null && daysLeft > 0
                              ? `${daysLeft} days left`
                              : daysLeft === 0
                              ? 'Due today!'
                              : 'Past due'}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{formatCurrency(current)}</p>
                      <p className="text-xs text-gray-500">of {formatCurrency(target)}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{pct}% saved</span>
                      <span>{formatCurrency(target - current)} to go</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#1F2937]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={`h-full rounded-full ${pct >= 100 ? 'bg-green-500' : 'bg-indigo-500'}`}
                      />
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => { setContributingGoal(goal); contribForm.reset() }}
                  >
                    + Add Contribution
                  </Button>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Add Goal Dialog */}
      <Dialog open={addOpen} onClose={() => { setAddOpen(false); form.reset() }} title="New Savings Goal" size="sm">
        <form onSubmit={form.handleSubmit((d) => addMutation.mutate(d))} className="space-y-4">
          <Input label="Goal Name" placeholder="e.g. Emergency Fund" error={form.formState.errors.name?.message} {...form.register('name')} />
          <Input label="Target Amount" type="number" step="0.01" prefix="$" error={form.formState.errors.targetAmount?.message} {...form.register('targetAmount')} />
          <Input label="Current Savings" type="number" step="0.01" prefix="$" hint="How much have you already saved?" {...form.register('currentAmount')} />
          <Input label="Target Date" type="date" hint="Optional" {...form.register('targetDate')} />
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setAddOpen(false); form.reset() }}>Cancel</Button>
            <Button type="submit" loading={addMutation.isPending}>Create Goal</Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Contribute Dialog */}
      <Dialog open={!!contributingGoal} onClose={() => { setContributingGoal(null); contribForm.reset() }} title={`Add to "${contributingGoal?.name ?? ''}"`} size="sm">
        <form onSubmit={contribForm.handleSubmit((d) => contribMutation.mutate({ id: contributingGoal.id, amount: parseFloat(d.amount) }))} className="space-y-4">
          <Input label="Amount" type="number" step="0.01" prefix="$" error={contribForm.formState.errors.amount?.message} {...contribForm.register('amount')} />
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => { setContributingGoal(null); contribForm.reset() }}>Cancel</Button>
            <Button type="submit" loading={contribMutation.isPending}>Add Contribution</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  )
}
