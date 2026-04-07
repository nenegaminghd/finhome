'use client'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import type { BudgetOverviewItem } from '@/types'
import { Button } from '@/components/ui/button'

interface TopCategoriesCardProps {
  categories: BudgetOverviewItem[]
}

export function TopCategoriesCard({ categories }: TopCategoriesCardProps) {
  const sorted = [...categories].sort((a, b) => b.spent - a.spent).slice(0, 7)
  const maxSpent = sorted[0]?.spent ?? 1

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#E5E7EB]">Top Categories</h3>
          <p className="text-xs text-[#6B7280] mt-0.5">This month's spending breakdown</p>
        </div>
        <Link href="/budget">
          <Button variant="ghost" size="icon-sm" className="text-[#4B5563] hover:text-white">
            <ArrowRight size={14} />
          </Button>
        </Link>
      </div>

      {/* Category bars */}
      <div className="space-y-3">
        {sorted.map((cat, i) => {
          const overBudget = cat.percentage > 100
          return (
            <motion.div
              key={cat.categoryId}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group hover:bg-white/[0.02] rounded-xl p-2 -mx-2 transition-colors"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cat.categoryColor }}
                  />
                  <span className="text-sm font-medium text-[#D1D5DB]">{cat.categoryName}</span>
                  {overBudget && (
                    <span className="text-[10px] font-semibold text-[#EF4444] bg-[#EF4444]/10 px-1.5 py-0.5 rounded">
                      OVER
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="numeric font-semibold text-[#E5E7EB]">
                    {formatCurrency(cat.spent)}
                  </span>
                  {cat.budgeted > 0 && (
                    <span className="text-[#4B5563]">/ {formatCurrency(cat.budgeted)}</span>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="relative h-1.5 w-full rounded-full bg-white/[0.05]">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: overBudget ? '#EF4444' : cat.categoryColor,
                    boxShadow: overBudget
                      ? '0 0 6px rgba(239,68,68,0.4)'
                      : `0 0 6px ${cat.categoryColor}60`,
                  }}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min(100, (cat.spent / maxSpent) * 100)}%`,
                  }}
                  transition={{ duration: 0.7, delay: i * 0.06, ease: 'easeOut' }}
                />
                {cat.budgeted > 0 && (
                  <div
                    className="absolute top-0 h-full w-px bg-white/20"
                    style={{ left: `${Math.min(100, (cat.budgeted / maxSpent) * 100)}%` }}
                  />
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
