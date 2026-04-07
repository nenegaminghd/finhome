'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Zap } from 'lucide-react'
import { format, addDays } from 'date-fns'
import Link from 'next/link'
import { formatCurrency, cn } from '@/lib/utils'
import type { UpcomingBill } from '@/types'
import { Button } from '@/components/ui/button'

interface UpcomingBillsCardProps {
  bills: UpcomingBill[]
}

function urgencyColor(days: number, isPaid: boolean) {
  if (isPaid) return { dot: 'bg-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/10' }
  if (days <= 0) return { dot: 'bg-red-500', text: 'text-red-400', bg: 'bg-red-500/10' }
  if (days <= 3) return { dot: 'bg-amber-500', text: 'text-amber-400', bg: 'bg-amber-500/10' }
  return { dot: 'bg-[#374151]', text: 'text-[#6B7280]', bg: 'bg-[#1F2937]/50' }
}

function dueDateLabel(days: number, isPaid: boolean, dueDay: number) {
  if (isPaid) return 'Paid'
  if (days <= 0) return 'Overdue'
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days <= 7) return `${days}d`
  const d = new Date()
  return `Apr ${dueDay}`
}

export function UpcomingBillsCard({ bills }: UpcomingBillsCardProps) {
  const totalDue = bills
    .filter((b) => !b.isPaid)
    .reduce((sum, b) => sum + b.amount, 0)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#E5E7EB]">Upcoming Bills</h3>
          <p className="text-xs text-[#6B7280] mt-0.5">
            {formatCurrency(totalDue)} due · {bills.filter((b) => !b.isPaid).length} remaining
          </p>
        </div>
        <Link href="/bills">
          <Button variant="ghost" size="icon-sm" className="text-[#4B5563] hover:text-white">
            <ArrowRight size={14} />
          </Button>
        </Link>
      </div>

      {/* Bill list */}
      <div className="space-y-1.5">
        {bills.map((bill, i) => {
          const colors = urgencyColor(bill.daysUntilDue, bill.isPaid)
          const dueLabel = dueDateLabel(bill.daysUntilDue, bill.isPaid, bill.dueDay)

          return (
            <motion.div
              key={bill.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/[0.03] transition-colors"
            >
              {/* Status dot */}
              <div className={cn('h-2 w-2 flex-shrink-0 rounded-full', colors.dot)} />

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[#E5E7EB] truncate">{bill.name}</span>
                  {bill.isAutoPay && (
                    <Zap size={10} className="flex-shrink-0 text-[#3B82F6]" aria-label="Auto-pay on" />
                  )}
                </div>
                <span className="text-[10px] text-[#4B5563]">{bill.category} · Monthly</span>
              </div>

              {/* Due label */}
              <span
                className={cn(
                  'flex-shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold',
                  colors.bg,
                  colors.text
                )}
              >
                {dueLabel}
              </span>

              {/* Amount */}
              <span className="flex-shrink-0 text-sm font-semibold numeric text-[#E5E7EB] w-20 text-right">
                {formatCurrency(bill.amount)}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
