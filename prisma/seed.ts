import { PrismaClient, CategoryGroup, DebtType, AssetType, Frequency } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // 1. Create Household
  const household = await prisma.household.upsert({
    where: { id: 'household-demo' },
    update: {},
    create: {
      id: 'household-demo',
      name: 'The Johnson Household',
      currency: 'USD',
    },
  })

  // 2. Create Users
  const password = await bcrypt.hash('password123', 12)

  const sarah = await prisma.user.upsert({
    where: { email: 'sarah@finhome.app' },
    update: {},
    create: {
      name: 'Sarah Johnson',
      email: 'sarah@finhome.app',
      password,
      color: '#6366f1',
      householdId: household.id,
    },
  })

  const mike = await prisma.user.upsert({
    where: { email: 'mike@finhome.app' },
    update: {},
    create: {
      name: 'Mike Johnson',
      email: 'mike@finhome.app',
      password,
      color: '#06b6d4',
      householdId: household.id,
    },
  })

  // 3. Create default categories
  const categories = [
    // Income
    { name: 'Salary', group: CategoryGroup.INCOME, icon: 'briefcase', color: '#10b981' },
    { name: 'Freelance', group: CategoryGroup.INCOME, icon: 'laptop', color: '#06b6d4' },
    { name: 'Investments', group: CategoryGroup.INCOME, icon: 'trending-up', color: '#8b5cf6' },
    { name: 'Side Income', group: CategoryGroup.INCOME, icon: 'dollar-sign', color: '#f59e0b' },
    // Needs
    { name: 'Housing', group: CategoryGroup.NEED, icon: 'home', color: '#3b82f6' },
    { name: 'Groceries', group: CategoryGroup.NEED, icon: 'shopping-cart', color: '#10b981' },
    { name: 'Utilities', group: CategoryGroup.NEED, icon: 'zap', color: '#f59e0b' },
    { name: 'Insurance', group: CategoryGroup.NEED, icon: 'shield', color: '#6366f1' },
    { name: 'Healthcare', group: CategoryGroup.NEED, icon: 'heart', color: '#ef4444' },
    { name: 'Transportation', group: CategoryGroup.NEED, icon: 'car', color: '#8b5cf6' },
    // Wants
    { name: 'Dining Out', group: CategoryGroup.WANT, icon: 'utensils', color: '#f97316' },
    { name: 'Entertainment', group: CategoryGroup.WANT, icon: 'tv', color: '#ec4899' },
    { name: 'Shopping', group: CategoryGroup.WANT, icon: 'bag', color: '#a78bfa' },
    { name: 'Subscriptions', group: CategoryGroup.WANT, icon: 'refresh-cw', color: '#06b6d4' },
    // Lifestyle
    { name: 'Travel', group: CategoryGroup.LIFESTYLE, icon: 'plane', color: '#0ea5e9' },
    { name: 'Fitness', group: CategoryGroup.LIFESTYLE, icon: 'activity', color: '#10b981' },
    { name: 'Personal Care', group: CategoryGroup.LIFESTYLE, icon: 'sparkles', color: '#f472b6' },
    { name: 'Education', group: CategoryGroup.LIFESTYLE, icon: 'book', color: '#6366f1' },
    // Savings
    { name: 'Emergency Fund', group: CategoryGroup.SAVINGS, icon: 'umbrella', color: '#10b981' },
    { name: 'Retirement', group: CategoryGroup.SAVINGS, icon: 'piggy-bank', color: '#8b5cf6' },
    { name: 'Investments', group: CategoryGroup.SAVINGS, icon: 'trending-up', color: '#3b82f6' },
  ]

  const createdCategories: Record<string, string> = {}
  for (const cat of categories) {
    const created = await prisma.category.create({
      data: { ...cat, isDefault: true, householdId: household.id },
    })
    createdCategories[cat.name] = created.id
  }

  // 4. Create income streams
  await prisma.income.createMany({
    data: [
      {
        source: "Sarah's Salary",
        amount: 5800,
        frequency: Frequency.MONTHLY,
        startDate: new Date('2024-01-01'),
        isActive: true,
        userId: sarah.id,
        householdId: household.id,
      },
      {
        source: "Mike's Salary",
        amount: 6200,
        frequency: Frequency.MONTHLY,
        startDate: new Date('2024-01-01'),
        isActive: true,
        userId: mike.id,
        householdId: household.id,
      },
      {
        source: 'Freelance Design',
        description: 'Monthly freelance projects',
        amount: 1200,
        frequency: Frequency.MONTHLY,
        startDate: new Date('2024-03-01'),
        isActive: true,
        userId: sarah.id,
        householdId: household.id,
      },
    ],
  })

  // 5. Create sample expenses (last 3 months)
  const now = new Date()
  const months = [-2, -1, 0]
  const sampleExpenses = []

  for (const monthOffset of months) {
    const expenseDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 15)
    sampleExpenses.push(
      { description: 'Rent', amount: 2200, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 1), categoryId: createdCategories['Housing'], userId: sarah.id },
      { description: 'Whole Foods', amount: 320, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 5), categoryId: createdCategories['Groceries'], userId: sarah.id },
      { description: 'Electric Bill', amount: 145, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 8), categoryId: createdCategories['Utilities'], userId: mike.id },
      { description: 'Internet', amount: 80, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 8), categoryId: createdCategories['Utilities'], userId: mike.id },
      { description: 'Car Insurance', amount: 220, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 10), categoryId: createdCategories['Insurance'], userId: mike.id },
      { description: 'Dinner - Chez Paul', amount: 87, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 12), categoryId: createdCategories['Dining Out'], userId: sarah.id },
      { description: 'Netflix', amount: 18, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 15), categoryId: createdCategories['Subscriptions'], userId: sarah.id },
      { description: 'Spotify', amount: 11, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 15), categoryId: createdCategories['Subscriptions'], userId: mike.id },
      { description: 'Gym Membership', amount: 65, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 1), categoryId: createdCategories['Fitness'], userId: mike.id },
      { description: 'Gas', amount: 95, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 18), categoryId: createdCategories['Transportation'], userId: mike.id },
      { description: 'Amazon Shopping', amount: 142, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 20), categoryId: createdCategories['Shopping'], userId: sarah.id },
      { description: 'Doctor Visit Copay', amount: 30, date: new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 22), categoryId: createdCategories['Healthcare'], userId: sarah.id },
    )
  }

  for (const expense of sampleExpenses) {
    await prisma.expense.create({
      data: { ...expense, householdId: household.id },
    })
  }

  // 6. Create budgets for current month
  const budgetData = [
    { categoryName: 'Housing', amount: 2300 },
    { categoryName: 'Groceries', amount: 400 },
    { categoryName: 'Utilities', amount: 250 },
    { categoryName: 'Transportation', amount: 150 },
    { categoryName: 'Dining Out', amount: 200 },
    { categoryName: 'Entertainment', amount: 100 },
    { categoryName: 'Shopping', amount: 200 },
    { categoryName: 'Subscriptions', amount: 60 },
    { categoryName: 'Healthcare', amount: 100 },
    { categoryName: 'Fitness', amount: 80 },
  ]

  for (const budget of budgetData) {
    if (createdCategories[budget.categoryName]) {
      await prisma.budget.create({
        data: {
          categoryId: createdCategories[budget.categoryName],
          amount: budget.amount,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
          householdId: household.id,
        },
      })
    }
  }

  // 7. Create debts
  const debts = await prisma.debt.createMany({
    data: [
      {
        name: 'Chase Sapphire Credit Card',
        type: DebtType.CREDIT_CARD,
        balance: 4850,
        originalBalance: 8000,
        interestRate: 23.99,
        minPayment: 145,
        dueDay: 15,
        householdId: household.id,
      },
      {
        name: "Sarah's Student Loan",
        type: DebtType.STUDENT_LOAN,
        balance: 18400,
        originalBalance: 35000,
        interestRate: 5.05,
        minPayment: 320,
        dueDay: 1,
        householdId: household.id,
      },
      {
        name: "Mike's Car Loan",
        type: DebtType.AUTO_LOAN,
        balance: 11200,
        originalBalance: 28000,
        interestRate: 4.5,
        minPayment: 485,
        dueDay: 20,
        householdId: household.id,
      },
    ],
  })

  // 8. Create savings goals
  await prisma.savingsGoal.createMany({
    data: [
      {
        name: 'Emergency Fund',
        targetAmount: 30000,
        currentAmount: 18500,
        icon: 'umbrella',
        color: '#10b981',
        householdId: household.id,
      },
      {
        name: 'Hawaii Vacation',
        targetAmount: 8000,
        currentAmount: 2400,
        targetDate: new Date(now.getFullYear() + 1, 5, 1),
        icon: 'plane',
        color: '#3b82f6',
        householdId: household.id,
      },
      {
        name: 'Home Down Payment',
        targetAmount: 80000,
        currentAmount: 31000,
        targetDate: new Date(now.getFullYear() + 2, 11, 31),
        icon: 'home',
        color: '#8b5cf6',
        householdId: household.id,
      },
      {
        name: 'New Laptop',
        targetAmount: 2500,
        currentAmount: 1800,
        targetDate: new Date(now.getFullYear(), now.getMonth() + 2, 1),
        icon: 'laptop',
        color: '#f59e0b',
        householdId: household.id,
      },
    ],
  })

  // 9. Create recurring bills
  await prisma.bill.createMany({
    data: [
      { name: 'Rent', amount: 2200, dueDay: 1, category: 'Housing', householdId: household.id },
      { name: 'Electric', amount: 145, dueDay: 8, category: 'Utilities', householdId: household.id },
      { name: 'Internet', amount: 80, dueDay: 8, category: 'Utilities', isAutoPay: true, householdId: household.id },
      { name: 'Car Insurance', amount: 220, dueDay: 10, category: 'Insurance', isAutoPay: true, householdId: household.id },
      { name: 'Netflix', amount: 18, dueDay: 15, category: 'Subscriptions', isAutoPay: true, householdId: household.id },
      { name: 'Spotify', amount: 11, dueDay: 15, category: 'Subscriptions', isAutoPay: true, householdId: household.id },
      { name: 'Gym', amount: 65, dueDay: 1, category: 'Fitness', isAutoPay: true, householdId: household.id },
      { name: 'Phone Bill', amount: 140, dueDay: 22, category: 'Utilities', isAutoPay: true, householdId: household.id },
    ],
  })

  // 10. Create assets
  await prisma.asset.createMany({
    data: [
      { name: 'Chase Checking', type: AssetType.CHECKING, value: 8400, householdId: household.id },
      { name: 'High-Yield Savings', type: AssetType.SAVINGS, value: 18500, description: 'Ally Bank HYSA', householdId: household.id },
      { name: "Sarah's 401(k)", type: AssetType.RETIREMENT, value: 42000, householdId: household.id },
      { name: "Mike's 401(k)", type: AssetType.RETIREMENT, value: 38500, householdId: household.id },
      { name: 'Brokerage (Fidelity)', type: AssetType.INVESTMENT, value: 15200, householdId: household.id },
      { name: "Mike's Car", type: AssetType.VEHICLE, value: 18000, description: '2022 Honda Accord', householdId: household.id },
    ],
  })

  console.log('✅ Seed complete!')
  console.log('─────────────────────────────')
  console.log('Demo Users:')
  console.log('  sarah@finhome.app / password123')
  console.log('  mike@finhome.app  / password123')
  console.log('─────────────────────────────')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
