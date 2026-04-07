import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const schema = z.object({
  householdName: z.string().min(2).max(100),
  name: z.string().min(2).max(100),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { householdName, name, email, password } = parsed.data

    // Check if email is taken
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    const hashed = await bcrypt.hash(password, 12)

    // Create household and first user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const household = await tx.household.create({
        data: { name: householdName },
      })

      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashed,
          householdId: household.id,
        },
      })

      // Seed default categories
      const defaultCategories = [
        { name: 'Salary', group: 'INCOME' as const, icon: 'briefcase', color: '#10b981' },
        { name: 'Side Income', group: 'INCOME' as const, icon: 'dollar-sign', color: '#06b6d4' },
        { name: 'Housing', group: 'NEED' as const, icon: 'home', color: '#3b82f6' },
        { name: 'Groceries', group: 'NEED' as const, icon: 'shopping-cart', color: '#10b981' },
        { name: 'Utilities', group: 'NEED' as const, icon: 'zap', color: '#f59e0b' },
        { name: 'Healthcare', group: 'NEED' as const, icon: 'heart', color: '#ef4444' },
        { name: 'Transportation', group: 'NEED' as const, icon: 'car', color: '#8b5cf6' },
        { name: 'Dining Out', group: 'WANT' as const, icon: 'utensils', color: '#f97316' },
        { name: 'Entertainment', group: 'WANT' as const, icon: 'tv', color: '#ec4899' },
        { name: 'Shopping', group: 'WANT' as const, icon: 'bag', color: '#a78bfa' },
        { name: 'Subscriptions', group: 'WANT' as const, icon: 'refresh-cw', color: '#06b6d4' },
        { name: 'Travel', group: 'LIFESTYLE' as const, icon: 'plane', color: '#0ea5e9' },
        { name: 'Fitness', group: 'LIFESTYLE' as const, icon: 'activity', color: '#10b981' },
        { name: 'Personal Care', group: 'LIFESTYLE' as const, icon: 'sparkles', color: '#f472b6' },
      ]

      await tx.category.createMany({
        data: defaultCategories.map((c) => ({
          ...c,
          isDefault: true,
          householdId: household.id,
        })),
      })

      return { household, user }
    })

    return NextResponse.json({
      message: 'Account created successfully',
      userId: result.user.id,
    })
  } catch (err) {
    console.error('[REGISTER]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
