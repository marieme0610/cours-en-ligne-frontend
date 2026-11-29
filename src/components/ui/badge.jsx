import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5',
  {
    variants: {
      variant: {
        default: 'border border-border bg-secondary text-foreground',
        brand: 'brand',
        accent: 'border border-primary/30 bg-accent text-accent-foreground',
        success: 'border border-success/30 bg-success/12 text-success',
        warning: 'border border-data/35 bg-data/12 text-data',
        muted: 'bg-muted text-muted-foreground',
        glass: 'glass text-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
