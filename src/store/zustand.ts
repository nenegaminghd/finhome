import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarCollapsed: boolean
  mobileMenuOpen: boolean
  theme: 'light' | 'dark' | 'system'
  activeModal: string | null
  toggleSidebar: () => void
  setSidebarCollapsed: (v: boolean) => void
  toggleMobileMenu: () => void
  openMobileMenu: () => void
  closeMobileMenu: () => void
  setTheme: (t: 'light' | 'dark' | 'system') => void
  openModal: (id: string) => void
  closeModal: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileMenuOpen: false,
      theme: 'dark',
      activeModal: null,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      toggleMobileMenu: () =>
        set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),
      openMobileMenu: () => set({ mobileMenuOpen: true }),
      closeMobileMenu: () => set({ mobileMenuOpen: false }),
      setTheme: (t) => set({ theme: t }),
      openModal: (id) => set({ activeModal: id }),
      closeModal: () => set({ activeModal: null }),
    }),
    { name: 'finhome-ui' }
  )
)

// ─── Quick Actions Store ──────────────────────────────────────────────────────

interface QuickActionState {
  isAddExpenseOpen: boolean
  isAddIncomeOpen: boolean
  isPayDebtOpen: boolean
  openAddExpense: () => void
  openAddIncome: () => void
  openPayDebt: () => void
  closeAll: () => void
}

export const useQuickActions = create<QuickActionState>()((set) => ({
  isAddExpenseOpen: false,
  isAddIncomeOpen: false,
  isPayDebtOpen: false,
  openAddExpense: () =>
    set({ isAddExpenseOpen: true, isAddIncomeOpen: false, isPayDebtOpen: false }),
  openAddIncome: () =>
    set({ isAddIncomeOpen: true, isAddExpenseOpen: false, isPayDebtOpen: false }),
  openPayDebt: () =>
    set({ isPayDebtOpen: true, isAddExpenseOpen: false, isAddIncomeOpen: false }),
  closeAll: () =>
    set({ isAddExpenseOpen: false, isAddIncomeOpen: false, isPayDebtOpen: false }),
}))
