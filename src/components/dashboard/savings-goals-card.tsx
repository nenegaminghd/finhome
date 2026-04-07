'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Calendar } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { SavingsGoalPreview } from '@/types'
import { Button } from '@/components/ui/button'

interface SavingsGoalsCardProps {
  goals: SavingsGoalPreview[]
}

export function SavingsGoalsCard({ goals }: SavingsGoalsCardProps) {
  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#E5E7EB]">Savings Goals</h3>
          <p className="text-xs text-[#6B7280] mt-0.5">{goals.length} active goals</p>
        </div>
        <Link href="/savings">
          <Button variant="ghost" size="icon-sm" className="text-[#4B5563] hover:text-white">
            <ArrowRight size={14} />
          </Button>
        </Link>
      </div>

      {/* Goals grid */}
      <div className="grid grid-cols-2 gap-3">
        {goals.map((goal, i) => (
          <motion.div
            key={goal.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-xl border border-[#1F2937] bg-[#0B0F1A] p-3 hover:border-white/10 transition-colors group"
          >
            {/* Icon + name */}
            <div className="flex items-start justify-between mb-2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl text-sm"
                style={{ backgroundColor: goal.color + '20', color: goal.color }}
              >
                {goalEmoji(goal.icon)}
              </div>
              <span className="text-xs font-bold numeric" style={{ color: goal.color }}>
                {goal.percentage}%
              </span>
            </div>

            <p className="text-xs font-semibold text-[#E5E7EB] truncate mb-0.5">{goal.name}</p>

            {/* Progress ring (simplified bar) */}
            <div className="my-2 h-1 w-full rounded-full bg-white/[0.05]">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: goal.color }}
                initial={{ width: 0 }}
                animate={{ width: `${goal.percentage}%` }}
                transition={{ duration: 0.8, delay: i * 0.08, ease: 'easeOut' }}
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] numeric text-[#9CA3AF]">
                {formatCurrency(goal.currentAmount, { compact: true })}
              </span>
              <span className="text-[11px] numeric text-[#4B5563]">
                {formatCurrency(goal.targetAmount, { compact: true })}
              </span>
            </div>

            {goal.targetDate && (
              <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#4B5563]">
                <Calendar size={9} />
                <span>Target: {formatDate(goal.targetDate, 'MMM yyyy')}</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function goalEmoji(icon: string): string {
  const map: Record<string, string> = {
    umbrella: '☂️',
    plane: '✈️',
    home: '🏠',
    laptop: '💻',
    target: '🎯',
    car: '🚗',
    heart: '❤️',
    star: '⭐',
    gift: '🎁',
    'piggy-bank': '🐷',
  }
  return map[icon] ?? '🎯'
}
