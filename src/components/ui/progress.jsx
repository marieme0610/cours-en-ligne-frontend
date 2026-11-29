import { cn } from '@/lib/utils'

/** Barre de progression fine ; le remplissage prend la teinte de la catégorie avec une lueur. */
export function Progress({ value = 0, color = 'var(--primary)', label = 'Progression', className }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn('h-2 w-full overflow-hidden rounded-full bg-secondary', className)}>
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${value}%`, backgroundColor: color, boxShadow: `0 0 12px ${color}` }}
      />
    </div>
  )
}
