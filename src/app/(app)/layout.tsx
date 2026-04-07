import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { MobileNav } from '@/components/layout/mobile-nav'
import { AddExpenseDialog, AddIncomeDialog, PayDebtDialog } from '@/components/dashboard/quick-action-dialogs'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="flex h-screen overflow-hidden bg-[#0B0F1A]">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-screen-2xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8 pb-20 md:pb-6">
            {children}
          </div>
        </main>
      </div>
      <MobileNav />
      <AddExpenseDialog />
      <AddIncomeDialog />
      <PayDebtDialog />
    </div>
  )
}
