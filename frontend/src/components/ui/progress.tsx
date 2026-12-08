import * as React from 'react'
import { cn } from '@/lib/utils'

type ProgressProps = React.HTMLAttributes<HTMLDivElement> & {
  value: number
}

function Progress({ className, value, ...props }: ProgressProps) {
  const safeValue = Math.max(0, Math.min(100, value))

  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-black', className)}
      {...props}
    >
      <div
        className='h-full rounded-full bg-accent-lime transition-all duration-300'
        style={{ width: `${safeValue}%` }}
      />
    </div>
  )
}

export { Progress }
