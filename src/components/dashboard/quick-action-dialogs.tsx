'use client'

import { motion } from 'framer-motion'
import { useQuickActions } from '@/store/zustand'
import { Dialog, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import { format } from 'date-fns'

// ─── Add Expense Dialog ────────────────────────────────────────────────────────

const expenseSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  amount: z.string().min(1).refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Enter a valid amount'),
  categoryId: z.string().min(1, 'Select a category'),
  date: z.string().min(1, 'Date is required'),
})

type ExpenseForm = z.infer<typeof expenseSchema>

export function AddExpenseDialog() {
  const { isAddExpenseOpen, closeAll } = useQuickActions()
  const qc = useQueryClient()

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => axios.get('/api/categories').then((r) => r.data),
    enabled: isAddExpenseOpen,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseForm>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { date: format(new Date(), 'yyyy-MM-dd') },
  })

  const mutation = useMutation({
    mutationFn: (data: ExpenseForm) =>
      axios.post('/api/expenses', {
        description: data.description,
        amount: parseFloat(data.amount),
        categoryId: data.categoryId,
        date: new Date(data.date).toISOString(),
      }),
    onSuccess: () => {
      toast.success('Expense added!')
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['expenses'] })
      reset()
      closeAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed to add expense'),
  })

  const expenseCategories = categories
    .filter((c: any) => c.group !== 'INCOME' && c.group !== 'SAVINGS')
    .map((c: any) => ({ value: c.id, label: c.name }))

  return (
    <Dialog
      open={isAddExpenseOpen}
      onClose={() => { closeAll(); reset() }}
      title="Add Expense"
      description="Record a new expense to your household"
      size="sm"
    >
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Input
          label="Description"
          placeholder="e.g. Whole Foods, Netflix..."
          error={errors.description?.message}
          {...register('description')}
        />

        <Input
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          prefix="$"
          error={errors.amount?.message}
          {...register('amount')}
        />

        <Select
          label="Category"
          options={expenseCategories}
          placeholder="Select category..."
          error={errors.categoryId?.message}
          {...register('categoryId')}
        />

        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register('date')}
        />

        <DialogFooter>
          <Button variant="secondary" type="button" onClick={() => { closeAll(); reset() }}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Add Expense
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}

// ─── Add Income Dialog ─────────────────────────────────────────────────────────

const incomeSchema = z.object({
  source: z.string().min(1, 'Source is required'),
  amount: z.string().min(1).refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Enter a valid amount'),
  frequency: z.string().min(1, 'Select frequency'),
  startDate: z.string().min(1, 'Start date is required'),
})

type IncomeForm = z.infer<typeof incomeSchema>

const FREQ_OPTIONS = [
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'BIWEEKLY', label: 'Bi-weekly' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'ANNUAL', label: 'Annually' },
  { value: 'ONE_TIME', label: 'One-time' },
]

export function AddIncomeDialog() {
  const { isAddIncomeOpen, closeAll } = useQuickActions()
  const qc = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IncomeForm>({
    resolver: zodResolver(incomeSchema),
    defaultValues: { frequency: 'MONTHLY', startDate: format(new Date(), 'yyyy-MM-dd') },
  })

  const mutation = useMutation({
    mutationFn: (data: IncomeForm) =>
      axios.post('/api/income', {
        source: data.source,
        amount: parseFloat(data.amount),
        frequency: data.frequency,
        startDate: new Date(data.startDate).toISOString(),
      }),
    onSuccess: () => {
      toast.success('Income stream added!')
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['income'] })
      reset()
      closeAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed to add income'),
  })

  return (
    <Dialog
      open={isAddIncomeOpen}
      onClose={() => { closeAll(); reset() }}
      title="Add Income"
      description="Add a new income stream"
      size="sm"
    >
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Input
          label="Source"
          placeholder="e.g. Salary, Freelance..."
          error={errors.source?.message}
          {...register('source')}
        />

        <Input
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          prefix="$"
          error={errors.amount?.message}
          {...register('amount')}
        />

        <Select
          label="Frequency"
          options={FREQ_OPTIONS}
          error={errors.frequency?.message}
          {...register('frequency')}
        />

        <Input
          label="Start Date"
          type="date"
          error={errors.startDate?.message}
          {...register('startDate')}
        />

        <DialogFooter>
          <Button variant="secondary" type="button" onClick={() => { closeAll(); reset() }}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Add Income
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}

// ─── Pay Debt Dialog ───────────────────────────────────────────────────────────

const payDebtSchema = z.object({
  debtId: z.string().min(1, 'Select a debt'),
  amount: z.string().min(1).refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Enter a valid amount'),
  date: z.string().min(1, 'Date is required'),
})

type PayDebtForm = z.infer<typeof payDebtSchema>

export function PayDebtDialog() {
  const { isPayDebtOpen, closeAll } = useQuickActions()
  const qc = useQueryClient()

  const { data: debts = [] } = useQuery({
    queryKey: ['debts'],
    queryFn: () => axios.get('/api/debts').then((r) => r.data),
    enabled: isPayDebtOpen,
  })

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PayDebtForm>({
    resolver: zodResolver(payDebtSchema),
    defaultValues: { date: format(new Date(), 'yyyy-MM-dd') },
  })

  const selectedDebtId = watch('debtId')
  const selectedDebt = debts.find((d: any) => d.id === selectedDebtId)

  // Pre-fill amount when a debt is chosen
  const handleDebtChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const debt = debts.find((d: any) => d.id === e.target.value)
    if (debt) setValue('amount', String(debt.minPayment ?? ''))
  }

  const mutation = useMutation({
    mutationFn: (data: PayDebtForm) =>
      axios.post(`/api/debts/${data.debtId}/payment`, {
        amount: parseFloat(data.amount),
        date: new Date(data.date).toISOString(),
      }),
    onSuccess: () => {
      toast.success('Payment recorded!')
      qc.invalidateQueries({ queryKey: ['debts'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      reset()
      closeAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed to record payment'),
  })

  const debtOptions = debts.map((d: any) => ({
    value: d.id,
    label: `${d.name} — ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(d.balance)} @ ${d.interestRate}%`,
  }))

  return (
    <Dialog
      open={isPayDebtOpen}
      onClose={() => { closeAll(); reset() }}
      title="Record Debt Payment"
      description="Apply a payment to one of your debt accounts"
      size="sm"
    >
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Select
          label="Debt Account"
          options={debtOptions}
          placeholder="Select a debt..."
          error={errors.debtId?.message}
          {...register('debtId')}
          onChange={(e) => { register('debtId').onChange(e); handleDebtChange(e) }}
        />

        {selectedDebt && (
          <p className="text-xs text-gray-400">
            Remaining balance: <span className="text-gray-200 font-medium">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedDebt.balance)}
            </span>
            {' · '}Min payment: <span className="text-gray-200 font-medium">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedDebt.minPayment)}/mo
            </span>
          </p>
        )}

        <Input
          label="Payment Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          prefix="$"
          error={errors.amount?.message}
          {...register('amount')}
        />

        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register('date')}
        />

        <DialogFooter>
          <Button variant="secondary" type="button" onClick={() => { closeAll(); reset() }}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending} disabled={debts.length === 0}>
            Record Payment
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
