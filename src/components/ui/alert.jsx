import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const alertVariants = cva('flex items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0', {
  variants: {
    variant: {
      default: 'glass',
      warning: 'border-data/30 bg-data/10 [&>svg]:text-data',
      success: 'border-success/30 bg-success/10 [&>svg]:text-success',
      destructive: 'border-destructive/30 bg-destructive/10 [&>svg]:text-destructive',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function Alert({ className, variant, ...props }) {
  return <div role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
}
