'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import { MOCK_DASHBOARD } from '@/lib/mock-data'
import { formatCurrency } from '@/lib/utils'
import { TrendingUp, Target, Calculator, Lightbulb } from 'lucide-react'
import { format, addMonths } from 'date-fns'

function buildProjection(
  currentNetWorth: number,
  monthlySavings: number,
  months: number
) {
  return Array.from({ length: months }, (_, i) => ({
    month: format(addMonths(new Date(), i + 1), 'MMM yy'),
    netWorth: Math.round(currentNetWorth + monthlySavings * (i + 1)),
  }))
}

function buildDebtPayoff(debts: any[], strategy: 'avalanche' | 'snowball') {
  if (!debts?.length) return []
  const sorted = [...debts].sort((a, b) =>
    strategy === 'avalanche'
      ? Number(b.interestRate) - Number(a.interestRate)
      : Number(a.balance) - Number(b.balance)
  )
  // Simplified projection: show months to payoff first debt
  const first = sorted[0]
  const bal = Number(first?.balance ?? 0)
  const rate = Number(first?.interestRate ?? 5) / 100 / 12
  const pmt = Number(first?.minimumPayment ?? 100)
  if (pmt <= bal * rate) return []
  const months = Math.ceil(Math.log(pmt / (pmt - bal * rate)) / Math.log(1 + rate))
  return Array.from({ length: Math.min(months, 60) }, (_, i) => {
    const remaining = bal * Math.pow(1 + rate, i + 1) - pmt * ((Math.pow(1 + rate, i + 1) - 1) / rate)
    return { month: format(addMonths(new Date(), i + 1), 'MMM yy'), balance: Math.max(0, Math.round(remaining)) }
  })
}

const CUSTOM_TOOLTIP = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[#1F2937] bg-[#0B0F1A] p-3 text-sm shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function PlanningPage() {
  const [strategy, setStrategy] = useState<'avalanche' | 'snowball'>('avalanche')
  const [projectionYears, setProjectionYears] = useState(5)

  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => axios.get('/api/dashboard').then((r) => r.data),
    staleTime: 60_000,
  })

  const { data: debts = [] } = useQuery({
    queryKey: ['debts'],
    queryFn: () => axios.get('/api/debts').then((r) => r.data),
  })

  const d = data ?? MOCK_DASHBOARD
  const monthlySavings = Math.max(0, (d.totalMonthlyIncome ?? 0) - (d.currentMonthExpenses ?? 0))
  const projection = buildProjection(d.netWorth ?? 0, monthlySavings, projectionYears * 12)
  const debtPayoff = buildDebtPayoff(debts, strategy)
  const totalDebt = debts.reduce((s: number, db: any) => s + Number(db.balance), 0)

  const metrics = [
    { label: 'Net Worth', value: formatCurrency(d.netWorth ?? 0), icon: TrendingUp, color: 'indigo' },
    { label: 'Monthly Savings', value: formatCurrency(monthlySavings), icon: Target, color: 'green' },
    { label: 'Total Debt', value: formatCurrency(totalDebt), icon: Calculator, color: 'red' },
    { label: 'Health Score', value: `${d.healthScore ?? 0}/100`, icon: Lightbulb, color: 'amber' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Planning</h1>
        <p className="text-sm text-gray-400 mt-0.5">Forecast your financial future</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-[#1F2937] bg-[#111827] p-5">
            <div className={`inline-flex items-center justify-center h-8 w-8 rounded-lg bg-${color}-500/10 mb-3`}>
              <Icon className={`h-4 w-4 text-${color}-400`} />
            </div>
            <p className="text-xs text-gray-400">{label}</p>
            <p className={`text-xl font-bold text-${color}-400 mt-0.5`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Net Worth Projection */}
      <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-white">Net Worth Projection</h2>
          <div className="flex gap-2">
            {[1, 3, 5, 10].map((y) => (
              <button
                key={y}
                onClick={() => setProjectionYears(y)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${projectionYears === y ? 'bg-indigo-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {y}y
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={projection} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: '#6B7280', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={Math.floor(projection.length / 6)}
            />
            <YAxis
              tick={{ fill: '#6B7280', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CUSTOM_TOOLTIP />} />
            <Area type="monotone" dataKey="netWorth" name="Net Worth" stroke="#6366f1" strokeWidth={2} fill="url(#nwGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Debt Payoff */}
      {debts.length > 0 && (
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-white">Debt Payoff Projection</h2>
            <div className="flex gap-2">
              {(['avalanche', 'snowball'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStrategy(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${strategy === s ? 'bg-red-500/20 text-red-400' : 'text-gray-400 hover:text-white'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-400 mb-4">
            {strategy === 'avalanche'
              ? '🔥 Avalanche — highest interest rate first (saves most interest)'
              : '⛄ Snowball — smallest balance first (motivational wins)'}
          </p>
          {debtPayoff.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={debtPayoff} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="debtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} axisLine={false} interval={Math.floor(debtPayoff.length / 5)} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Area type="monotone" dataKey="balance" name="Debt Balance" stroke="#ef4444" strokeWidth={2} fill="url(#debtGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8">
              Payment is less than monthly interest — increase your payments to pay off this debt.
            </p>
          )}
        </div>
      )}

      {/* Smart tips */}
      <div className="rounded-2xl border border-[#1F2937] bg-[#111827] p-6">
        <h2 className="font-semibold text-white mb-4">Smart Recommendations</h2>
        <div className="space-y-3">
          {[
            monthlySavings < (d.totalMonthlyIncome ?? 0) * 0.2
              ? { icon: '⚠️', text: `Increase savings to ${formatCurrency((d.totalMonthlyIncome ?? 0) * 0.2 - monthlySavings)} more/mo to hit the 20% rule.` }
              : { icon: '✅', text: `You're saving ${Math.round((monthlySavings / (d.totalMonthlyIncome ?? 1)) * 100)}% of income — above the 20% benchmark. Keep it up!` },
            totalDebt > 0
              ? { icon: '💳', text: `Use the ${strategy} strategy to pay off ${formatCurrency(totalDebt)} in total debt.` }
              : { icon: '🎉', text: 'No debt! Consider maximizing investment contributions.' },
            (d.emergencyFundMonths ?? 0) < 3
              ? { icon: '🛡️', text: `Build an emergency fund covering 3–6 months of expenses (${formatCurrency((d.currentMonthExpenses ?? 0) * 3)} target).` }
              : { icon: '🛡️', text: `Emergency fund covers ${(d.emergencyFundMonths ?? 0).toFixed(1)} months — ${(d.emergencyFundMonths ?? 0) >= 6 ? 'excellent!' : 'aim for 6 months.'}` },
          ].map(({ icon, text }, i) => (
            <div key={i} className="flex gap-3 items-start p-3 rounded-xl bg-[#0B0F1A] border border-[#1F2937]">
              <span className="text-lg">{icon}</span>
              <p className="text-sm text-gray-300">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
