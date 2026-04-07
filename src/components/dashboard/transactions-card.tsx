'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, CheckSquare, Square, ArrowRight } from 'lucide-react'
import { formatCurrency, formatRelativeDate } from '@/lib/utils'
import type { RecentExpense } from '@/types'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface TransactionsCardProps {
  transactions: RecentExpense[]
}

export function TransactionsCard({ transactions }: TransactionsCardProps) {
  const [reviewed, setReviewed] = useState<Set<string>>(new Set())
  const [allMarked, setAllMarked] = useState(false)

  const toggleReview = (id: string) => {
    setReviewed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const markAll = () => {
    if (allMarked) {
      setReviewed(new Set())
      setAllMarked(false)
    } else {
      setReviewed(new Set(transactions.map((t) => t.id)))
      setAllMarked(true)
    }
  }

  const unreviewed = transactions.filter((t) => !reviewed.has(t.id))

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#E5E7EB]">Transactions to Review</h3>
          <p className="text-xs text-[#6B7280] mt-0.5">
            {unreviewed.length} of {transactions.length} pending
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAll}
            className="flex items-center gap-1.5 text-xs text-[#9CA3AF] hover:text-[#E5E7EB] transition-colors"
          >
            <Check size={12} />
            {allMarked ? 'Unmark all' : 'Mark all reviewed'}
          </button>
        </div>
      </div>

      {/* Transaction list */}
      <div className="space-y-1">
        {transactions.slice(0, 7).map((tx, i) => {
          const isReviewed = reviewed.has(tx.id)
          return (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-150 ${
                isReviewed
                  ? 'opacity-40'
                  : 'hover:bg-white/[0.03]'
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleReview(tx.id)}
                className="flex-shrink-0 text-[#4B5563] hover:text-[#6366f1] transition-colors"
              >
                {isReviewed ? (
                  <CheckSquare size={15} className="text-[#6366f1]" />
                ) : (
                  <Square size={15} />
                )}
              </button>

              {/* Merchant icon */}
              <div
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white uppercase"
                style={{ backgroundColor: tx.categoryColor + '25', color: tx.categoryColor }}
              >
                {tx.description.charAt(0)}
              </div>

              {/* Details */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#E5E7EB]">{tx.description}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  {/* Category badge */}
                  <span
                    className="inline-flex h-4 items-center rounded px-1.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: tx.categoryColor + '20',
                      color: tx.categoryColor,
                    }}
                  >
                    {tx.categoryName}
                  </span>
                  <span className="text-[10px] text-[#4B5563]">
                    {formatRelativeDate(tx.date)}
                  </span>
                </div>
              </div>

              {/* User avatar */}
              <div
                className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                style={{ backgroundColor: tx.userColor }}
                title={tx.userName}
              >
                {tx.userName.charAt(0)}
              </div>

              {/* Amount */}
              <span className="flex-shrink-0 text-sm font-semibold numeric text-[#EF4444]">
                -{formatCurrency(tx.amount)}
              </span>
            </motion.div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-[#1F2937]">
        <Link href="/expenses">
          <Button variant="ghost" size="sm" className="w-full gap-1.5 text-[#6B7280] hover:text-white">
            View all transactions
            <ArrowRight size={13} />
          </Button>
        </Link>
      </div>
    </div>
  )
}
