'use client'

import { useSession, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { Bell, LogOut, Plus, Settings, ChevronDown, Menu, AlertTriangle, TrendingDown, CheckCircle, Calendar } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useQuickActions, useUIStore } from '@/store/zustand'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

const NOTIFICATIONS = [
  {
    id: 1,
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/10',
    title: 'Budget Alert',
    body: 'Dining Out is 85% of your monthly limit.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 2,
    icon: Calendar,
    iconColor: 'text-blue-400',
    iconBg: 'bg-blue-500/10',
    title: 'Bill Due Soon',
    body: 'Netflix ($15.99) is due in 3 days.',
    time: '5h ago',
    unread: true,
  },
  {
    id: 3,
    icon: TrendingDown,
    iconColor: 'text-red-400',
    iconBg: 'bg-red-500/10',
    title: 'Unusual Spending',
    body: 'Groceries spend is 40% higher than last month.',
    time: '1d ago',
    unread: true,
  },
  {
    id: 4,
    icon: CheckCircle,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10',
    title: 'Goal Reached',
    body: 'Emergency Fund hit 50% of your target!',
    time: '2d ago',
    unread: false,
  },
]

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/income': 'Income',
  '/expenses': 'Expenses',
  '/budget': 'Budget',
  '/debts': 'Debt Management',
  '/savings': 'Savings & Goals',
  '/bills': 'Bills',
  '/planning': 'Planning',
}

export function Header() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { openAddExpense } = useQuickActions()
  const { toggleMobileMenu } = useUIStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState(NOTIFICATIONS)

  const unreadCount = notifications.filter((n) => n.unread).length

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))

  const title = PAGE_TITLES[pathname] ?? 'FinHome'
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <header className="sticky top-0 z-30 flex h-14 md:h-16 items-center justify-between border-b border-white/[0.06] bg-[#080810]/90 px-4 md:px-6 backdrop-blur-md">
      {/* Left: hamburger (mobile) + title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={toggleMobileMenu}
          className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex-shrink-0"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm md:text-base font-semibold text-white truncate">{title}</h1>
          {pathname === '/dashboard' && (
            <p className="hidden sm:block text-xs text-slate-500">
              {greeting}, {session?.user?.name?.split(' ')[0]} ·{' '}
              {format(new Date(), 'EEEE, MMMM d')}
            </p>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
        <Button
          size="sm"
          variant="default"
          onClick={openAddExpense}
          className="gap-1.5 h-8 md:h-9 px-2.5 md:px-3"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">Add Expense</span>
        </Button>

        <button
          onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false) }}
          className="relative flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          aria-label="Notifications"
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[9px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
            <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-white/[0.08] bg-[#0d0d1a] shadow-elevated overflow-hidden z-50"
              style={{ position: 'fixed', top: '56px', right: '16px' }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                <span className="text-sm font-semibold text-white">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.04]">
                {notifications.map((n) => {
                  const Icon = n.icon
                  return (
                    <div
                      key={n.id}
                      onClick={() => setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, unread: false } : x))}
                      className={cn(
                        'flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-white/5',
                        n.unread && 'bg-white/[0.02]'
                      )}
                    >
                      <div className={cn('flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg mt-0.5', n.iconBg)}>
                        <Icon size={14} className={n.iconColor} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                          <span className="text-[10px] text-slate-500 flex-shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.body}</p>
                      </div>
                      {n.unread && <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-500" />}
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {/* User menu — desktop only; mobile version is in the drawer */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className={cn(
              'flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm transition-colors',
              menuOpen ? 'bg-white/10' : 'hover:bg-white/5'
            )}
          >
            <div
              className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white flex-shrink-0"
              style={{ backgroundColor: session?.user?.color ?? '#6366f1' }}
            >
              {session?.user?.name?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-white">{session?.user?.name?.split(' ')[0]}</span>
            <ChevronDown size={14} className="text-slate-500" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-52 rounded-xl border border-white/[0.08] bg-[#0d0d1a] shadow-elevated overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-white/[0.06]">
                  <p className="text-sm font-medium text-white">{session?.user?.name}</p>
                  <p className="text-xs text-slate-500">{session?.user?.email}</p>
                </div>
                <div className="p-1">
                  <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                    <Settings size={14} />
                    Settings
                  </button>
                  <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
