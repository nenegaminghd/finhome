'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string
  subValue?: string
  trend?: number
  trendLabel?: string
  icon?: React.ReactNode
  accentColor?: string
  delay?: number
  className?: string
  large?: boolean
}

export function StatCard({
  title,
  value,
  subValue,
  trend,
  trendLabel,
  icon,
  accentColor = '#6366f1',
  delay = 0,
  className,
  large = false,
}: StatCardProps) {
  const trendPositive = trend !== undefined && trend > 0
  const trendNegative = trend !== undefined && trend < 0
  const TrendIcon = trendPositive ? TrendingUp : trendNegative ? TrendingDown : Minus

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-[#1F2937] bg-[#111827] p-5',
        'transition-all duration-200 hover:border-white/10 hover:shadow-elevated group',
        className
      )}
    >
      {/* Accent glow */}
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20"
        style={{ backgroundColor: accentColor }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-widest text-[#9CA3AF]">{title}</p>
        {icon && (
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accentColor}18` }}
          >
            <span style={{ color: accentColor }} className="[&_svg]:h-4 [&_svg]:w-4">
              {icon}
            </span>
          </div>
        )}
      </div>

      {/* Value */}
      <div className={cn('mt-3 numeric font-bold tracking-tight text-[#E5E7EB]', large ? 'text-3xl' : 'text-2xl')}>
        {value}
      </div>

      {/* Sub-value & trend */}
      <div className="mt-1.5 flex items-center gap-3">
        {subValue && <span className="text-xs text-[#6B7280]">{subValue}</span>}
        {trend !== undefined && (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium',
              trendPositive ? 'text-[#22C55E]' : trendNegative ? 'text-[#EF4444]' : 'text-[#9CA3AF]'
            )}
          >
            <TrendIcon size={11} />
            {Math.abs(trend).toFixed(1)}%
            {trendLabel && <span className="text-[#6B7280] font-normal">{trendLabel}</span>}
          </span>
        )}
      </div>
    </motion.div>
  )
}
