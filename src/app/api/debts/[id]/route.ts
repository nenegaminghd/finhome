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

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  balance: z.number().nonnegative().optional(),
  interestRate: z.number().nonnegative().max(100).optional(),
  minPayment: z.number().nonnegative().optional(),
  dueDay: z.number().int().min(1).max(31).nullable().optional(),
  isActive: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const debt = await prisma.debt.findFirst({
    where: { id, householdId: session.user.householdId },
  })
  if (!debt) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)
    const updated = await prisma.debt.update({ where: { id }, data })
    return NextResponse.json({
      ...updated,
      balance: Number(updated.balance),
      originalBalance: Number(updated.originalBalance),
      interestRate: Number(updated.interestRate),
      minPayment: Number(updated.minPayment),
    })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const debt = await prisma.debt.findFirst({
    where: { id, householdId: session.user.householdId },
  })
  if (!debt) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.debt.update({ where: { id }, data: { isActive: false } })
  return NextResponse.json({ success: true })
}
