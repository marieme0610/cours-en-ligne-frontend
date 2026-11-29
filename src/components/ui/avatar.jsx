import { cn } from '@/lib/utils'

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
}

/**
 * Pastille ronde avec des initiales (l'API n'a pas de photo).
 * Exemple : <Avatar initials="AD" />
 * Pour changer la couleur : <Avatar initials="MB" className="from-[#E58FB5] to-[#9B4B78]" />
 */
export function Avatar({ initials, size = 'md', className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7AA2FF] to-[#4A63C8] font-display font-semibold text-white ring-1 ring-white/25',
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  )
}
