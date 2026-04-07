import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const paymentSchema = z.object({
  amount: z.number().positive(),
  date: z.string().transform((s) => new Date(s)),
  note: z.string().optional(),
})

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const debt = await prisma.debt.findFirst({
    where: { id, householdId: session.user.householdId },
  })
  if (!debt) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = await req.json()
    const data = paymentSchema.parse(body)

    // Calculate principal vs interest
    const monthlyRate = Number(debt.interestRate) / 100 / 12
    const interest = Number(debt.balance) * monthlyRate
    const principal = Math.max(0, data.amount - interest)
    const newBalance = Math.max(0, Number(debt.balance) - principal)

    const [payment] = await prisma.$transaction([
      prisma.debtPayment.create({
        data: {
          debtId: debt.id,
          amount: data.amount,
          principal,
          interest,
          date: data.date,
          note: data.note,
        },
      }),
      prisma.debt.update({
        where: { id: debt.id },
        data: { balance: newBalance, isActive: newBalance > 0 },
      }),
    ])

    return NextResponse.json({
      ...payment,
      amount: Number(payment.amount),
      principal: Number(payment.principal),
      interest: Number(payment.interest),
    }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
