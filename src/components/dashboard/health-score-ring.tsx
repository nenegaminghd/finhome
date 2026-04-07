'use client'

import { motion } from 'framer-motion'
import { getHealthScoreColor, getHealthScoreLabel } from '@/lib/utils'

interface HealthScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
  showLabel?: boolean
}

export function HealthScoreRing({
  score,
  size = 120,
  strokeWidth = 10,
  showLabel = true,
}: HealthScoreRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (score / 100) * circumference
  const color = getHealthScoreColor(score)
  const label = getHealthScoreLabel(score)

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Background ring */}
      <svg
        width={size}
        height={size}
        className="absolute rotate-[-90deg]"
        viewBox={`0 0 ${size} ${size}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
          style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
        />
      </svg>

      {/* Center content */}
      <div className="relative flex flex-col items-center justify-center text-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-3xl font-bold numeric leading-none"
          style={{ color }}
        >
          {score}
        </motion.span>
        {showLabel && (
          <span className="mt-0.5 text-xs font-medium text-[#9CA3AF]">{label}</span>
        )}
      </div>
    </div>
  )
}
