# FinHome — Household Financial Operating System

A premium, full-stack household finance app built with **Next.js 14**, **TypeScript**, **Prisma**, **PostgreSQL**, and **TailwindCSS**.

![FinHome Dashboard](https://placehold.co/1200x600/0B0F1A/6366f1?text=FinHome+Dashboard)

---

## Features

| Module | Description |
|--------|-------------|
| **Dashboard** | Net worth, health score, cash-flow chart, transactions review, top categories, bills, savings goals |
| **Income** | Track multiple income streams with frequency normalization |
| **Expenses** | Log expenses by category with month-filter and search |
| **Budget** | Set monthly category limits, track vs actual in real-time |
| **Debts** | Manage debt accounts, record payments, see payoff progress |
| **Savings Goals** | Create goals, add contributions, track progress |
| **Bills** | Track recurring bills with auto-pay indicators and urgency alerts |
| **Planning** | Net worth projection, debt payoff (avalanche/snowball), smart recommendations |
| **Multi-user** | Household-scoped data — multiple family members share one household |

---

## Tech Stack

- **Framework**: Next.js 14 (App Router, Server Components, TypeScript)
- **Styling**: TailwindCSS 3.4 with custom design tokens
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js v4 (JWT, credentials provider)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **State**: Zustand + React Query v5
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React

---

## Prerequisites

- **Node.js** >= 18
- **PostgreSQL** running locally or a cloud URL (e.g. Neon, Supabase, Railway)

---

## Setup

### 1. Clone & install

```bash
git clone <repo-url>
cd "Financial System"
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
DATABASE_URL="postgresql://user:password@localhost:5432/finhome"
NEXTAUTH_SECRET="your-secret-here-generate-with-openssl-rand-hex-32"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a strong secret:
```bash
openssl rand -hex 32
```

### 3. Set up the database

```bash
# Push schema to the database
npx prisma db push

# Seed with demo data (Johnson Household)
npx prisma db seed
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Credentials

After seeding, log in with either:

| User | Email | Password |
|------|-------|----------|
| Sarah Johnson | `sarah@finhome.app` | `password123` |
| Mike Johnson | `mike@finhome.app` | `password123` |

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/            # Login & Register pages
│   ├── (app)/             # Authenticated app shell
│   │   ├── layout.tsx     # Sidebar + Header wrapper
│   │   ├── dashboard/     # Main dashboard
│   │   ├── income/
│   │   ├── expenses/
│   │   ├── budget/
│   │   ├── debts/
│   │   ├── savings/
│   │   ├── bills/
│   │   └── planning/
│   └── api/               # API route handlers
├── components/
│   ├── ui/                # Reusable UI (Button, Card, Dialog, ...)
│   ├── layout/            # Sidebar, Header, ThemeProvider
│   └── dashboard/         # Dashboard-specific widgets
├── lib/
│   ├── auth.ts            # NextAuth config
│   ├── calculations.ts    # Financial health score, net worth, payoff
│   ├── db.ts              # Prisma singleton
│   ├── mock-data.ts       # Mock data for offline/demo use
│   └── utils.ts           # formatCurrency, dates, colors
├── store/
│   └── zustand.ts         # UI state + quick-action modals
└── types/
    └── index.ts           # Shared TypeScript types
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx prisma studio` | Open Prisma Studio (DB GUI) |
| `npx prisma db seed` | Re-seed database |

---

## Financial Health Score

The dashboard calculates a composite score (0–100) across 4 pillars:

| Pillar | Weight | Target |
|--------|--------|--------|
| Savings Rate | 30% | ≥ 20% |
| Debt-to-Income | 30% | < 15% |
| Emergency Fund | 25% | ≥ 6 months |
| Budget Adherence | 15% | ≤ 95% of budget |

---

## Design Tokens

```css
--color-bg:       #0B0F1A  /* Page background */
--color-card:     #111827  /* Card surfaces */
--color-border:   #1F2937  /* Borders */
--color-text:     #E5E7EB  /* Primary text */
--color-muted:    #9CA3AF  /* Secondary text */
--color-income:   #22C55E  /* Income green */
--color-expense:  #EF4444  /* Expense red */
--color-brand:    #6366F1  /* Indigo accent */
```

---

## License

MIT
