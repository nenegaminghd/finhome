import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-brand-500/15 text-brand-300 border border-brand-500/20',
        success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
        warning: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
        destructive: 'bg-red-500/10 text-red-400 border border-red-500/20',
        secondary: 'bg-white/5 text-slate-400 border border-white/10',
        outline: 'border border-white/15 text-slate-300',
        income: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
        expense: 'bg-red-500/10 text-red-400 border border-red-500/20',
        need: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
        want: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
        lifestyle: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
        savings: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
