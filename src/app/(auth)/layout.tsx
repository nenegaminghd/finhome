import { Sparkles } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#06060e] flex">
      {/* Left panel - Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#06060e] via-[#0d0d1a] to-[#06060e]">
        {/* Mesh gradient bg */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(at 30% 30%, rgba(99,102,241,0.15) 0px, transparent 60%),
              radial-gradient(at 70% 70%, rgba(139,92,246,0.10) 0px, transparent 50%),
              radial-gradient(at 80% 20%, rgba(6,182,212,0.08) 0px, transparent 40%)
            `,
          }}
        />

        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 shadow-glow">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold text-white">FinHome</span>
          </div>

          {/* Feature highlights */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-white leading-tight text-balance">
                Your household's financial command center.
              </h2>
              <p className="mt-3 text-slate-400 text-base leading-relaxed">
                Track net worth, manage budgets, destroy debt, and build wealth — 
                all in one beautifully designed system.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Net Worth Tracking', icon: '📈' },
                { label: 'Smart Budgets', icon: '🎯' },
                { label: 'Debt Payoff Plans', icon: '💳' },
                { label: 'Savings Goals', icon: '🏆' },
                { label: 'Bill Management', icon: '📅' },
                { label: 'Health Score', icon: '✨' },
              ].map((f) => (
                <div
                  key={f.label}
                  className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] px-3 py-2.5"
                >
                  <span className="text-base">{f.icon}</span>
                  <span className="text-sm text-slate-300 font-medium">{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-8">
            {[
              { value: '$140K', label: 'Avg net worth tracked' },
              { value: '2 users', label: 'Per household' },
              { value: '100%', label: 'Privacy first' },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-bold text-white numeric">{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  )
}
