import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/**
 * Un champ de saisie avec une icône à gauche.
 * Exemple : <IconInput icon={Mail} id="email" type="email" placeholder="awa@example.sn" />
 */
export function IconInput({ icon: Icon, className, ...props }) {
  return (
    <div className="relative">
      <Icon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" />
      <Input className={cn('pl-10.5', className)} {...props} />
    </div>
  )
}
