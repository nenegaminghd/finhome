import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const createSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['CREDIT_CARD', 'STUDENT_LOAN', 'MORTGAGE', 'AUTO_LOAN', 'PERSONAL_LOAN', 'MEDICAL', 'OTHER']),
  balance: z.number().nonnegative(),
  originalBalance: z.number().positive(),
  interestRate: z.number().nonnegative().max(100),
  minPayment: z.number().nonnegative(),
  dueDay: z.number().int().min(1).max(31).optional(),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const debts = await prisma.debt.findMany({
    where: { householdId: session.user.householdId, isActive: true },
    include: {
      payments: { orderBy: { date: 'desc' }, take: 3 },
    },
    orderBy: { balance: 'desc' },
  })

  return NextResponse.json(
    debts.map((d) => ({
      ...d,
      balance: Number(d.balance),
      originalBalance: Number(d.originalBalance),
      interestRate: Number(d.interestRate),
      minPayment: Number(d.minPayment),
      payments: d.payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
        principal: Number(p.principal),
        interest: Number(p.interest),
      })),
    }))
  )
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = createSchema.parse(body)

    const debt = await prisma.debt.create({
      data: { ...data, householdId: session.user.householdId },
    })

    return NextResponse.json({
      ...debt,
      balance: Number(debt.balance),
      originalBalance: Number(debt.originalBalance),
      interestRate: Number(debt.interestRate),
      minPayment: Number(debt.minPayment),
    }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
