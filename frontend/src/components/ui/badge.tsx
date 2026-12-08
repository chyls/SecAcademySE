import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em]',
  {
    variants: {
      variant: {
        default: 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30',
        lime: 'bg-accent-lime/20 text-accent-lime border border-accent-lime/30',
        orange: 'bg-accent-orange/20 text-accent-orange border border-accent-orange/30',
        muted: 'bg-surface2 text-muted border border-white/10',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge }
