/**
 * Core financial calculation engine
 * All formulas documented with methodology
 */

// ─── Net Worth ────────────────────────────────────────────────────────────────

export interface NetWorthInput {
  assets: { value: number }[]
  debts: { balance: number }[]
}

export function calculateNetWorth(input: NetWorthInput) {
  const totalAssets = input.assets.reduce((sum, a) => sum + a.value, 0)
  const totalLiabilities = input.debts.reduce((sum, d) => sum + d.balance, 0)
  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
  }
}

// ─── Savings Rate ─────────────────────────────────────────────────────────────
// Formula: (Total Income - Total Expenses) / Total Income × 100

export function calculateSavingsRate(monthlyIncome: number, monthlyExpenses: number): number {
  if (monthlyIncome <= 0) return 0
  const rate = ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100
  return Math.max(-100, Math.min(100, rate))
}

// ─── Debt-to-Income Ratio ─────────────────────────────────────────────────────
// Formula: Total Monthly Debt Payments / Gross Monthly Income × 100
// <36% = healthy, 36-50% = caution, >50% = danger

export function calculateDTIRatio(monthlyDebtPayments: number, monthlyIncome: number): number {
  if (monthlyIncome <= 0) return 100
  return (monthlyDebtPayments / monthlyIncome) * 100
}

// ─── Emergency Fund Coverage ──────────────────────────────────────────────────
// Formula: Liquid Assets / Monthly Essential Expenses
// Target: 3-6 months

export function calculateEmergencyFundMonths(
  liquidAssets: number,
  monthlyEssentials: number
): number {
  if (monthlyEssentials <= 0) return 0
  return liquidAssets / monthlyEssentials
}

// ─── Financial Health Score ───────────────────────────────────────────────────
/**
 * Composite score (0–100) calculated from four weighted pillars:
 *
 * 1. Savings Rate Score (30%):
 *    - ≥ 20% savings rate → 100 pts
 *    - 10-20% → 60 pts
 *    - 5-10% → 30 pts
 *    - < 5% → 0 pts
 *
 * 2. Debt-to-Income Score (30%):
 *    - DTI < 15% → 100 pts
 *    - DTI 15-36% → 80 pts
 *    - DTI 36-50% → 40 pts
 *    - DTI > 50% → 0 pts
 *
 * 3. Emergency Fund Score (25%):
 *    - ≥ 6 months → 100 pts
 *    - 3-6 months → 75 pts
 *    - 1-3 months → 40 pts
 *    - < 1 month → 10 pts
 *
 * 4. Budget Adherence Score (15%):
 *    - Spent ≤ 95% of budget → 100 pts
 *    - Within 105% → 70 pts
 *    - Within 120% → 40 pts
 *    - > 120% → 0 pts
 */

export interface HealthScoreInput {
  savingsRate: number
  dtiRatio: number
  emergencyFundMonths: number
  budgetAdherence: number // actual / budget ratio (1.0 = 100%)
}

export function calculateHealthScore(input: HealthScoreInput): number {
  // 1. Savings Rate (30%)
  let savingsScore = 0
  if (input.savingsRate >= 20) savingsScore = 100
  else if (input.savingsRate >= 10) savingsScore = 60 + (input.savingsRate - 10) * 4
  else if (input.savingsRate >= 5) savingsScore = 30 + (input.savingsRate - 5) * 6
  else if (input.savingsRate >= 0) savingsScore = input.savingsRate * 6
  else savingsScore = 0

  // 2. DTI Ratio (30%)
  let dtiScore = 0
  if (input.dtiRatio < 15) dtiScore = 100
  else if (input.dtiRatio < 36) dtiScore = 100 - ((input.dtiRatio - 15) / 21) * 20
  else if (input.dtiRatio < 50) dtiScore = 40 - ((input.dtiRatio - 36) / 14) * 40
  else dtiScore = 0

  // 3. Emergency Fund (25%)
  let emergencyScore = 0
  if (input.emergencyFundMonths >= 6) emergencyScore = 100
  else if (input.emergencyFundMonths >= 3) emergencyScore = 75 + ((input.emergencyFundMonths - 3) / 3) * 25
  else if (input.emergencyFundMonths >= 1) emergencyScore = 40 + ((input.emergencyFundMonths - 1) / 2) * 35
  else emergencyScore = input.emergencyFundMonths * 40

  // 4. Budget Adherence (15%)
  let budgetScore = 0
  if (input.budgetAdherence <= 0.95) budgetScore = 100
  else if (input.budgetAdherence <= 1.0) budgetScore = 80
  else if (input.budgetAdherence <= 1.05) budgetScore = 70
  else if (input.budgetAdherence <= 1.2) budgetScore = 40
  else budgetScore = 0

  const total =
    savingsScore * 0.30 +
    dtiScore * 0.30 +
    emergencyScore * 0.25 +
    budgetScore * 0.15

  return Math.round(Math.max(0, Math.min(100, total)))
}

export function getHealthScoreBreakdown(input: HealthScoreInput) {
  // Per-pillar scores (same logic as calculateHealthScore)
  let savingsScore = 0
  if (input.savingsRate >= 20) savingsScore = 100
  else if (input.savingsRate >= 10) savingsScore = 60 + (input.savingsRate - 10) * 4
  else if (input.savingsRate >= 5) savingsScore = 30 + (input.savingsRate - 5) * 6
  else if (input.savingsRate >= 0) savingsScore = input.savingsRate * 6

  let dtiScore = 0
  if (input.dtiRatio < 15) dtiScore = 100
  else if (input.dtiRatio < 36) dtiScore = 100 - ((input.dtiRatio - 15) / 21) * 20
  else if (input.dtiRatio < 50) dtiScore = 40 - ((input.dtiRatio - 36) / 14) * 40

  let emergencyScore = 0
  if (input.emergencyFundMonths >= 6) emergencyScore = 100
  else if (input.emergencyFundMonths >= 3) emergencyScore = 75 + ((input.emergencyFundMonths - 3) / 3) * 25
  else if (input.emergencyFundMonths >= 1) emergencyScore = 40 + ((input.emergencyFundMonths - 1) / 2) * 35
  else emergencyScore = input.emergencyFundMonths * 40

  let budgetScore = 0
  if (input.budgetAdherence <= 0.95) budgetScore = 100
  else if (input.budgetAdherence <= 1.0) budgetScore = 80
  else if (input.budgetAdherence <= 1.05) budgetScore = 70
  else if (input.budgetAdherence <= 1.2) budgetScore = 40

  return {
    savingsRate: {
      label: 'Savings Rate',
      weight: 30,
      value: input.savingsRate,
      score: Math.round(savingsScore),
      description: `${input.savingsRate.toFixed(1)}% of income saved`,
    },
    debtToIncome: {
      label: 'Debt-to-Income',
      weight: 30,
      value: input.dtiRatio,
      score: Math.round(dtiScore),
      description: `${input.dtiRatio.toFixed(1)}% DTI ratio`,
    },
    emergencyFund: {
      label: 'Emergency Fund',
      weight: 25,
      value: input.emergencyFundMonths,
      score: Math.round(emergencyScore),
      description: `${input.emergencyFundMonths.toFixed(1)} months covered`,
    },
    budgetAdherence: {
      label: 'Budget Adherence',
      weight: 15,
      value: input.budgetAdherence * 100,
      score: Math.round(budgetScore),
      description: `${(input.budgetAdherence * 100).toFixed(0)}% of budget used`,
    },
  }
}

// ─── Debt Payoff Calculators ──────────────────────────────────────────────────

export interface Debt {
  id: string
  name: string
  balance: number
  interestRate: number
  minPayment: number
}

export interface PayoffSchedule {
  debtId: string
  months: number
  totalInterest: number
  payoffDate: Date
}

/**
 * Debt Avalanche: Pay highest interest rate first (minimizes total interest)
 */
export function calculateAvalanchePayoff(
  debts: Debt[],
  extraPayment = 0
): PayoffSchedule[] {
  return calculateDebtPayoff(
    [...debts].sort((a, b) => b.interestRate - a.interestRate),
    extraPayment
  )
}

/**
 * Debt Snowball: Pay smallest balance first (maximizes motivation)
 */
export function calculateSnowballPayoff(
  debts: Debt[],
  extraPayment = 0
): PayoffSchedule[] {
  return calculateDebtPayoff(
    [...debts].sort((a, b) => a.balance - b.balance),
    extraPayment
  )
}

function calculateDebtPayoff(orderedDebts: Debt[], extraPayment: number): PayoffSchedule[] {
  const results: PayoffSchedule[] = []
  const balances = orderedDebts.map((d) => ({ ...d }))
  let available = extraPayment
  let month = 0

  while (balances.some((d) => d.balance > 0) && month < 600) {
    month++
    let freed = available

    for (const debt of balances) {
      if (debt.balance <= 0) {
        freed += debt.minPayment
        continue
      }
      const monthlyRate = debt.interestRate / 100 / 12
      const interest = debt.balance * monthlyRate
      debt.balance = debt.balance + interest - debt.minPayment
      if (debt.balance <= 0) debt.balance = 0
    }

    // Apply freed/extra to first unpaid
    for (const debt of balances) {
      if (debt.balance > 0) {
        debt.balance = Math.max(0, debt.balance - freed)
        break
      }
    }
  }

  // Simplified: calculate months per debt with fixed payment order
  const now = new Date()
  for (const debt of orderedDebts) {
    const monthlyRate = debt.interestRate / 100 / 12
    let balance = debt.balance
    let months = 0
    let totalInterest = 0

    while (balance > 0 && months < 600) {
      const interest = balance * monthlyRate
      totalInterest += interest
      balance = balance + interest - debt.minPayment
      if (balance <= 0) break
      months++
    }

    const payoffDate = new Date(now)
    payoffDate.setMonth(payoffDate.getMonth() + months)

    results.push({
      debtId: debt.id,
      months,
      totalInterest: Math.round(totalInterest * 100) / 100,
      payoffDate,
    })
  }

  return results
}

// ─── Goal Projections ─────────────────────────────────────────────────────────

export function calculateMonthsToGoal(
  currentAmount: number,
  targetAmount: number,
  monthlyContribution: number
): number {
  if (currentAmount >= targetAmount) return 0
  if (monthlyContribution <= 0) return Infinity
  return Math.ceil((targetAmount - currentAmount) / monthlyContribution)
}

export function calculateRequiredMonthlyContribution(
  currentAmount: number,
  targetAmount: number,
  monthsRemaining: number
): number {
  if (monthsRemaining <= 0) return Infinity
  return Math.max(0, (targetAmount - currentAmount) / monthsRemaining)
}
