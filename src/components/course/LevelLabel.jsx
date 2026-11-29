import { levelDots, levelLabels } from '@/lib/course'
import { cn } from '@/lib/utils'

// Le niveau avec ses points : ●○○ Débutant
export function LevelLabel({ level, className }) {
  const filled = levelDots[level] ?? 1
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-semibold', className)}>
      <span aria-hidden="true" className="flex gap-0.5">
        {[1, 2, 3].map((dot) => (
          <span key={dot} className={cn('size-2 rounded-full border border-current', dot <= filled && 'bg-current')} />
        ))}
      </span>
      {levelLabels[level] ?? level}
    </span>
  )
}
