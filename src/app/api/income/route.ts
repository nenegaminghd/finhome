import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const createSchema = z.object({
  source: z.string().min(1).max(100),
  description: z.string().optional(),
  amount: z.number().positive(),
  frequency: z.enum(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY', 'ANNUAL', 'ONE_TIME']),
  startDate: z.string().transform((s) => new Date(s)),
  endDate: z.string().transform((s) => new Date(s)).optional(),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const incomes = await prisma.income.findMany({
    where: { householdId: session.user.householdId },
    include: { user: { select: { id: true, name: true, color: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(
    incomes.map((i) => ({ ...i, amount: Number(i.amount) }))
  )
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = createSchema.parse(body)

    const income = await prisma.income.create({
      data: {
        ...data,
        userId: session.user.id,
        householdId: session.user.householdId,
      },
      include: { user: { select: { id: true, name: true, color: true } } },
    })

    return NextResponse.json({ ...income, amount: Number(income.amount) }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    }
    console.error('[INCOME POST]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
