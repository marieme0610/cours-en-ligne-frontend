import { cn } from '@/lib/utils'

export const fieldControl = cn(
  'w-full min-w-0 rounded-xl border border-input bg-secondary text-sm text-foreground transition-all outline-none placeholder:text-muted-foreground/70',
  'hover:border-primary/35 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15',
  'aria-invalid:border-destructive aria-invalid:ring-destructive/15',
  'disabled:cursor-not-allowed disabled:opacity-50',
)

export function Input({ className, type = 'text', ...props }) {
  return <input type={type} className={cn(fieldControl, 'h-11 px-4', className)} {...props} />
}
