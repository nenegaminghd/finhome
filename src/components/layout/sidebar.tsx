'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useSession } from 'next-auth/react'
import {
  LayoutDashboard,
  TrendingUp,
  CreditCard,
  PiggyBank,
  Target,
  Receipt,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/zustand'

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    color: 'text-brand-400',
  },
  {
    label: 'Income',
    href: '/income',
    icon: TrendingUp,
    color: 'text-emerald-400',
  },
  {
    label: 'Expenses',
    href: '/expenses',
    icon: CreditCard,
    color: 'text-red-400',
  },
  {
    label: 'Budget',
    href: '/budget',
    icon: PiggyBank,
    color: 'text-amber-400',
  },
  {
    label: 'Debts',
    href: '/debts',
    icon: Wallet,
    color: 'text-orange-400',
  },
  {
    label: 'Savings',
    href: '/savings',
    icon: Target,
    color: 'text-cyan-400',
  },
  {
    label: 'Bills',
    href: '/bills',
    icon: Receipt,
    color: 'text-purple-400',
  },
  {
    label: 'Planning',
    href: '/planning',
    icon: CalendarClock,
    color: 'text-pink-400',
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 240 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="relative hidden md:flex h-full flex-col border-r border-white/[0.06] bg-[#080810] overflow-hidden"
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-white/[0.06]">
        <AnimatePresence mode="wait">
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 shadow-glow">
                <Sparkles size={14} className="text-white" />
              </div>
              <span className="text-base font-bold text-white">FinHome</span>
            </motion.div>
          )}
        </AnimatePresence>
        {sidebarCollapsed && (
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-600">
            <Sparkles size={14} className="text-white" />
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150',
                  isActive
                    ? 'bg-brand-500/15 text-white'
                    : 'text-slate-500 hover:text-white hover:bg-white/[0.04]'
                )}
              >
                <div
                  className={cn(
                    'flex-shrink-0 transition-transform duration-150 group-hover:scale-110',
                    isActive ? item.color : 'text-slate-500 group-hover:text-slate-300'
                  )}
                >
                  <Icon size={18} />
                </div>
                <AnimatePresence mode="wait">
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1 }}
                      className="font-medium truncate"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && !sidebarCollapsed && (
                  <motion.div
                    layoutId="nav-active"
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400"
                  />
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-white/[0.06] p-3">
        <div className={cn('flex items-center gap-3', sidebarCollapsed && 'justify-center')}>
          {session?.user && (
            <>
              <div
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: session.user.color ?? '#6366f1' }}
              >
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
              <AnimatePresence mode="wait">
                {!sidebarCollapsed && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="min-w-0 flex-1"
                  >
                    <p className="truncate text-xs font-medium text-white">
                      {session.user.name}
                    </p>
                    <p className="truncate text-[10px] text-slate-500">
                      {session.user.householdName}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-[#0d0d1a] text-slate-500 hover:text-white transition-colors"
      >
        {sidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  )
}
