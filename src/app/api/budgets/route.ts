import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const schema = z.object({
  categoryId: z.string().cuid(),
  amount: z.number().positive(),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2100),
  alertAt: z.number().int().min(1).max(100).default(80),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const url = new URL(req.url)
  const month = url.searchParams.get('month')
  const year = url.searchParams.get('year')
  const now = new Date()

  const budgets = await prisma.budget.findMany({
    where: {
      householdId: session.user.householdId,
      month: month ? parseInt(month) : now.getMonth() + 1,
      year: year ? parseInt(year) : now.getFullYear(),
    },
    include: { category: true },
    orderBy: { category: { name: 'asc' } },
  })

  return NextResponse.json(budgets.map((b) => ({ ...b, amount: Number(b.amount) })))
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = schema.parse(body)

    const category = await prisma.category.findFirst({
      where: { id: data.categoryId, householdId: session.user.householdId },
    })
    if (!category) return NextResponse.json({ error: 'Invalid category' }, { status: 400 })

    const budget = await prisma.budget.upsert({
      where: {
        categoryId_month_year_householdId: {
          categoryId: data.categoryId,
          month: data.month,
          year: data.year,
          householdId: session.user.householdId,
        },
      },
      update: { amount: data.amount, alertAt: data.alertAt },
      create: { ...data, householdId: session.user.householdId },
      include: { category: true },
    })

    return NextResponse.json({ ...budget, amount: Number(budget.amount) })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
