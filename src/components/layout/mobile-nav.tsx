'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard,
  TrendingUp,
  CreditCard,
  PiggyBank,
  Wallet,
  Target,
  Receipt,
  CalendarClock,
  Sparkles,
  LogOut,
  X,
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/zustand'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, color: 'text-brand-400' },
  { label: 'Income',    href: '/income',    icon: TrendingUp,      color: 'text-emerald-400' },
  { label: 'Expenses',  href: '/expenses',  icon: CreditCard,      color: 'text-red-400' },
  { label: 'Budget',    href: '/budget',    icon: PiggyBank,       color: 'text-amber-400' },
  { label: 'Debts',     href: '/debts',     icon: Wallet,          color: 'text-orange-400' },
  { label: 'Savings',   href: '/savings',   icon: Target,          color: 'text-cyan-400' },
  { label: 'Bills',     href: '/bills',     icon: Receipt,         color: 'text-purple-400' },
  { label: 'Planning',  href: '/planning',  icon: CalendarClock,   color: 'text-pink-400' },
]

// Bottom tab bar items (most-used 4 + "More")
const BOTTOM_TABS = [
  { label: 'Home',     href: '/dashboard', icon: LayoutDashboard },
  { label: 'Expenses', href: '/expenses',  icon: CreditCard },
  { label: 'Budget',   href: '/budget',    icon: PiggyBank },
  { label: 'Debts',    href: '/debts',     icon: Wallet },
]

export function MobileNav() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { mobileMenuOpen, closeMobileMenu, toggleMobileMenu } = useUIStore()

  // Close drawer whenever the route changes
  useEffect(() => {
    closeMobileMenu()
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [mobileMenuOpen])

  return (
    <>
      {/* ── Bottom Tab Bar ─────────────────────────────────────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-white/[0.06] bg-[#080810]/95 backdrop-blur-md safe-bottom">
        <div className="flex items-center justify-around h-16 px-1">
          {BOTTOM_TABS.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 flex-1 h-full py-2 transition-colors',
                  isActive ? 'text-white' : 'text-slate-500'
                )}
              >
                <Icon size={20} className={isActive ? 'text-brand-400' : ''} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            )
          })}

          {/* More → opens drawer */}
          <button
            onClick={toggleMobileMenu}
            className={cn(
              'flex flex-col items-center justify-center gap-1 flex-1 h-full py-2 transition-colors',
              mobileMenuOpen ? 'text-brand-400' : 'text-slate-500'
            )}
          >
            <MoreHorizontal size={20} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>

      {/* ── Mobile Drawer ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/60 md:hidden"
              onClick={closeMobileMenu}
            />

            {/* Drawer panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-[#080810] border-r border-white/[0.06] flex flex-col md:hidden"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-4 h-14 border-b border-white/[0.06] flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex-shrink-0">
                    <Sparkles size={14} className="text-white" />
                  </div>
                  <span className="text-base font-bold text-white">FinHome</span>
                </div>
                <button
                  onClick={closeMobileMenu}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Nav items */}
              <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-0.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = pathname === item.href
                  const Icon = item.icon
                  return (
                    <Link key={item.href} href={item.href}>
                      <div
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all',
                          isActive
                            ? 'bg-brand-500/15 text-white'
                            : 'text-slate-500 hover:text-white hover:bg-white/[0.04]'
                        )}
                      >
                        <Icon
                          size={18}
                          className={cn('flex-shrink-0', isActive ? item.color : '')}
                        />
                        <span className="font-medium">{item.label}</span>
                        {isActive && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />
                        )}
                      </div>
                    </Link>
                  )
                })}
              </nav>

              {/* User section */}
              <div className="border-t border-white/[0.06] p-4 space-y-3 flex-shrink-0">
                {session?.user && (
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: session.user.color ?? '#6366f1' }}
                    >
                      {session.user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{session.user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{session.user.email}</p>
                    </div>
                  </div>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
