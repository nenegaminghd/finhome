'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, AlertTriangle, AlertCircle, ZapIcon, X, Info } from 'lucide-react'
import { useState } from 'react'
import type { Insight } from '@/types'
import { cn } from '@/lib/utils'

interface InsightsBannerProps {
  insights: Insight[]
}

const ICON_MAP: Record<string, React.ReactNode> = {
  'trending-up': <TrendingUp size={14} />,
  'alert-triangle': <AlertTriangle size={14} />,
  'alert-circle': <AlertCircle size={14} />,
  'zap': <ZapIcon size={14} />,
  'info': <Info size={14} />,
  'credit-card': <AlertTriangle size={14} />,
}

const TYPE_STYLES: Record<string, { bg: string; border: string; icon: string; text: string }> = {
  positive: { bg: 'bg-emerald-500/8', border: 'border-emerald-500/20', icon: 'text-emerald-400', text: 'text-emerald-300' },
  warning:  { bg: 'bg-amber-500/8',   border: 'border-amber-500/20',   icon: 'text-amber-400',   text: 'text-amber-300'  },
  negative: { bg: 'bg-red-500/8',     border: 'border-red-500/20',     icon: 'text-red-400',     text: 'text-red-300'    },
  info:     { bg: 'bg-blue-500/8',    border: 'border-blue-500/20',    icon: 'text-blue-400',    text: 'text-blue-300'   },
}

export function InsightsBanner({ insights }: InsightsBannerProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const visible = insights.filter((i) => !dismissed.has(i.id))

  if (visible.length === 0) return null

  return (
    <div className="flex gap-3 flex-wrap">
      <AnimatePresence>
        {visible.map((insight, idx) => {
          const styles = TYPE_STYLES[insight.type] ?? TYPE_STYLES.info
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.96, x: -8 }}
              transition={{ delay: idx * 0.06 }}
              className={cn(
                'group flex min-w-0 flex-1 items-start gap-3 rounded-xl border p-3',
                styles.bg,
                styles.border
              )}
            >
              <span className={cn('mt-0.5 flex-shrink-0', styles.icon)}>
                {ICON_MAP[insight.icon] ?? <Info size={14} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('text-xs font-semibold', styles.text)}>{insight.title}</p>
                <p className="text-xs text-[#6B7280] mt-0.5">{insight.description}</p>
              </div>
              <button
                onClick={() => setDismissed((p) => new Set([...p, insight.id]))}
                className="flex-shrink-0 text-[#4B5563] hover:text-[#9CA3AF] transition-colors opacity-0 group-hover:opacity-100"
              >
                <X size={12} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
