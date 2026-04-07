import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const createSchema = z.object({
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  dueDay: z.number().int().min(1).max(31),
  category: z.string().default('Other'),
  isAutoPay: z.boolean().default(false),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const bills = await prisma.bill.findMany({
    where: { householdId: session.user.householdId, isActive: true },
    include: {
      payments: {
        orderBy: { dueDate: 'desc' },
        take: 3,
      },
    },
    orderBy: { dueDay: 'asc' },
  })

  const now = new Date()

  return NextResponse.json(
    bills.map((b) => {
      const thisDue = new Date(now.getFullYear(), now.getMonth(), b.dueDay)
      const daysUntilDue = Math.round((thisDue.getTime() - now.getTime()) / 86400000)
      const latestPayment = b.payments[0]
      const isPaidThisMonth =
        latestPayment?.isPaid && latestPayment.dueDate.getMonth() === now.getMonth()

      return {
        ...b,
        amount: Number(b.amount),
        daysUntilDue: daysUntilDue < 0 ? daysUntilDue + 30 : daysUntilDue,
        isPaidThisMonth: isPaidThisMonth ?? false,
        payments: b.payments.map((p) => ({ ...p, amount: Number(p.amount) })),
      }
    })
  )
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = createSchema.parse(body)

    const bill = await prisma.bill.create({
      data: { ...data, householdId: session.user.householdId },
    })

    return NextResponse.json({ ...bill, amount: Number(bill.amount) }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
