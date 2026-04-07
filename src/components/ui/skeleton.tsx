import * as React from 'react'
import { cn } from '@/lib/utils'

const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'animate-pulse rounded-xl bg-white/[0.04]',
      className
    )}
    {...props}
  />
)

export { Skeleton }
