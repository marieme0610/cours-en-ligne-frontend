import { cn } from '@/lib/utils'

// Carte en verre. `as` change la balise : <Card as="li">, <Card as={Link} to="…">
export function Card({ as: Component = 'div', className, ...props }) {
  return <Component className={cn('glass rounded-3xl text-card-foreground', className)} {...props} />
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-wrap items-center justify-between gap-3 px-6 pt-6', className)} {...props} />
}

export function CardTitle({ className, ...props }) {
  return <h2 className={cn('font-display text-lg font-semibold', className)} {...props} />
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('mt-0.5 text-sm text-muted-foreground', className)} {...props} />
}

export function CardContent({ className, ...props }) {
  return <div className={cn('p-6', className)} {...props} />
}
