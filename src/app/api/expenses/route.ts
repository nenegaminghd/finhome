import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'
import { startOfMonth, endOfMonth } from 'date-fns'

const createSchema = z.object({
  description: z.string().min(1).max(200),
  amount: z.number().positive(),
  date: z.string().transform((s) => new Date(s)),
  categoryId: z.string().cuid(),
  isRecurring: z.boolean().default(false),
  frequency: z.enum(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY', 'ANNUAL', 'ONE_TIME']).optional(),
  notes: z.string().max(500).optional(),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const url = new URL(req.url)
  const month = url.searchParams.get('month')
  const year = url.searchParams.get('year')
  const categoryId = url.searchParams.get('categoryId')
  const userId = url.searchParams.get('userId')

  const where: any = { householdId: session.user.householdId }

  if (month && year) {
    const d = new Date(parseInt(year), parseInt(month) - 1, 1)
    where.date = { gte: startOfMonth(d), lte: endOfMonth(d) }
  }
  if (categoryId) where.categoryId = categoryId
  if (userId) where.userId = userId

  const expenses = await prisma.expense.findMany({
    where,
    include: {
      category: true,
      user: { select: { id: true, name: true, color: true } },
    },
    orderBy: { date: 'desc' },
  })

  return NextResponse.json(
    expenses.map((e) => ({ ...e, amount: Number(e.amount) }))
  )
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = createSchema.parse(body)

    // Verify category belongs to household
    const category = await prisma.category.findFirst({
      where: { id: data.categoryId, householdId: session.user.householdId },
    })
    if (!category) return NextResponse.json({ error: 'Invalid category' }, { status: 400 })

    const expense = await prisma.expense.create({
      data: {
        ...data,
        userId: session.user.id,
        householdId: session.user.householdId,
      },
      include: {
        category: true,
        user: { select: { id: true, name: true, color: true } },
      },
    })

    return NextResponse.json({ ...expense, amount: Number(expense.amount) }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    }
    console.error('[EXPENSE POST]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
