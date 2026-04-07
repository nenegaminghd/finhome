import * as React from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  color?: string
  showLabel?: boolean
  size?: 'sm' | 'default' | 'lg'
  animated?: boolean
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    { className, value, max = 100, color, showLabel, size = 'default', animated = true, ...props },
    ref
  ) => {
    const pct = Math.min(100, Math.max(0, (value / max) * 100))

    const heights = { sm: 'h-1', default: 'h-2', lg: 'h-3' }
    const barColor =
      color ??
      (pct >= 90 ? '#ef4444' : pct >= 75 ? '#f59e0b' : '#6366f1')

    return (
      <div ref={ref} className={cn('space-y-1', className)} {...props}>
        <div
          className={cn(
            'relative w-full overflow-hidden rounded-full bg-white/[0.05]',
            heights[size]
          )}
        >
          <div
            className={cn('h-full rounded-full transition-all duration-700 ease-out')}
            style={{
              width: `${pct}%`,
              backgroundColor: barColor,
              boxShadow: animated ? `0 0 8px ${barColor}60` : undefined,
            }}
          />
        </div>
        {showLabel && (
          <div className="flex justify-end">
            <span className="text-xs tabular-nums text-slate-500">{pct.toFixed(0)}%</span>
          </div>
        )}
      </div>
    )
  }
)
Progress.displayName = 'Progress'

export { Progress }
