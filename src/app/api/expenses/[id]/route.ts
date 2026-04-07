import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateSchema = z.object({
  description: z.string().min(1).max(200).optional(),
  amount: z.number().positive().optional(),
  date: z.string().transform((s) => new Date(s)).optional(),
  categoryId: z.string().cuid().optional(),
  isRecurring: z.boolean().optional(),
  frequency: z.enum(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY', 'ANNUAL', 'ONE_TIME']).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
})

async function getExpenseAndVerify(id: string, householdId: string) {
  return prisma.expense.findFirst({ where: { id, householdId } })
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const expense = await getExpenseAndVerify(id, session.user.householdId)
  if (!expense) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)

    if (data.categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: data.categoryId, householdId: session.user.householdId },
      })
      if (!category) return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
    }

    const updated = await prisma.expense.update({
      where: { id },
      data,
      include: { category: true, user: { select: { id: true, name: true, color: true } } },
    })

    return NextResponse.json({ ...updated, amount: Number(updated.amount) })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const expense = await getExpenseAndVerify(id, session.user.householdId)
  if (!expense) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.expense.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
