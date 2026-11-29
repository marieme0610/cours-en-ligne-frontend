import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Slot } from './slot'

/**
 * cva = une liste de classes par variante.
 * "default" = pilule brand doré ; "glass" = pilule en verre.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'brand hover:brightness-110',
        glass: 'glass text-foreground hover:bg-secondary',
        outline: 'border border-input text-foreground hover:border-primary/50 hover:bg-accent',
        ghost: 'text-foreground hover:bg-secondary',
        destructive: 'border border-destructive/40 text-destructive hover:bg-destructive/10',
        link: 'text-accent-foreground underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 px-4 text-[13px]',
        lg: 'h-13 px-7 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export function Button({ className, variant, size, asChild = false, type = 'button', ...props }) {
  if (asChild) {
    return <Slot className={cn(buttonVariants({ variant, size }), className)} {...props} />
  }
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
