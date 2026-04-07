import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateSchema = z.object({
  source: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  amount: z.number().positive().optional(),
  frequency: z.enum(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY', 'ANNUAL', 'ONE_TIME']).optional(),
  startDate: z.string().transform((s) => new Date(s)).optional(),
  endDate: z.string().transform((s) => new Date(s)).nullable().optional(),
  isActive: z.boolean().optional(),
})

async function getIncomeAndVerify(id: string, householdId: string) {
  return prisma.income.findFirst({ where: { id, householdId } })
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const income = await getIncomeAndVerify(id, session.user.householdId)
  if (!income) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = await req.json()
    const data = updateSchema.parse(body)

    const updated = await prisma.income.update({
      where: { id },
      data,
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

  const income = await getIncomeAndVerify(id, session.user.householdId)
  if (!income) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.income.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
