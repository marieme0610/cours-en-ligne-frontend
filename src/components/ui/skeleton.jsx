import { cn } from '@/lib/utils'

export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-xl bg-secondary motion-reduce:animate-none', className)} {...props} />
}
