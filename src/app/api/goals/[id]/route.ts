import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const contributeSchema = z.object({
  amount: z.number().positive(),
  date: z.string().transform((s) => new Date(s)),
  note: z.string().optional(),
})

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  targetAmount: z.number().positive().optional(),
  targetDate: z.string().transform((s) => new Date(s)).nullable().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  isCompleted: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const goal = await prisma.savingsGoal.findFirst({
    where: { id, householdId: session.user.householdId },
  })
  if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = await req.json()

    // Check if it's a contribution
    if ('note' in body || (body.amount && !body.targetAmount)) {
      const data = contributeSchema.parse(body)
      const newAmount = Number(goal.currentAmount) + data.amount
      const isCompleted = newAmount >= Number(goal.targetAmount)

      const [contribution] = await prisma.$transaction([
        prisma.goalContribution.create({
          data: { goalId: goal.id, ...data },
        }),
        prisma.savingsGoal.update({
          where: { id: goal.id },
          data: { currentAmount: newAmount, isCompleted },
        }),
      ])

      return NextResponse.json({ ...contribution, amount: Number(contribution.amount) })
    }

    // Otherwise it's an update
    const data = updateSchema.parse(body)
    const updated = await prisma.savingsGoal.update({ where: { id }, data })
    return NextResponse.json({
      ...updated,
      targetAmount: Number(updated.targetAmount),
      currentAmount: Number(updated.currentAmount),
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

  const goal = await prisma.savingsGoal.findFirst({
    where: { id, householdId: session.user.householdId },
  })
  if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.savingsGoal.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
