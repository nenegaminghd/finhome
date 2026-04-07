'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { MonthlyTrend } from '@/types'
import { formatCurrency } from '@/lib/utils'

interface CashFlowChartProps {
  data: MonthlyTrend[]
}

const TIME_FILTERS = ['1M', '3M', '6M', 'YTD', '1Y', 'ALL'] as const

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[#1F2937] bg-[#0B0F1A] p-3 shadow-elevated">
      <p className="mb-2 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-xs text-[#9CA3AF] capitalize">{entry.name}</span>
            <span className="ml-auto text-xs font-semibold numeric text-[#E5E7EB]">
              {formatCurrency(entry.value, { compact: true })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function filterData(data: MonthlyTrend[], filter: string): MonthlyTrend[] {
  if (!data.length) return data
  const currentYearMonth = data[data.length - 1].yearMonth ?? ''
  const currentYear = currentYearMonth.slice(0, 4)
  switch (filter) {
    case '1M': return data.slice(-1)
    case '3M': return data.slice(-3)
    case '6M': return data.slice(-6)
    case 'YTD': return data.filter((d) => (d.yearMonth ?? '').startsWith(currentYear))
    case '1Y': return data.slice(-12)
    case 'ALL': return data
    default: return data.slice(-6)
  }
}

export function CashFlowChart({ data }: CashFlowChartProps) {
  const [activeFilter, setActiveFilter] = useState<string>('6M')
  const filtered = filterData(data, activeFilter)

  return (
    <div>
      {/* Time filters */}
      <div className="flex items-center gap-1 mb-5">
        {TIME_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`relative px-3 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
              activeFilter === f
                ? 'text-white bg-[#1F2937]'
                : 'text-[#6B7280] hover:text-[#9CA3AF]'
            }`}
          >
            {activeFilter === f && (
              <motion.div
                layoutId="filter-pill"
                className="absolute inset-0 rounded-lg bg-[#1F2937]"
                transition={{ duration: 0.2 }}
              />
            )}
            <span className="relative z-10">{f}</span>
          </button>
        ))}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={filtered} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#6B7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: '#6B7280', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="income"
            stroke="#22C55E"
            strokeWidth={2}
            fill="url(#incomeGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#22C55E', strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="expenses"
            stroke="#EF4444"
            strokeWidth={2}
            fill="url(#expenseGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#EF4444', strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="savings"
            stroke="#3B82F6"
            strokeWidth={2}
            fill="url(#savingsGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#3B82F6', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="mt-3 flex items-center gap-5">
        {[
          { label: 'Income', color: '#22C55E' },
          { label: 'Expenses', color: '#EF4444' },
          { label: 'Savings', color: '#3B82F6' },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: l.color }} />
            <span className="text-xs text-[#6B7280]">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
