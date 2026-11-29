import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * cn() fusionne des classes Tailwind :
 * - clsx gère les conditions : cn('p-4', actif && 'bg-primary')
 * - twMerge garde la dernière classe en cas de conflit : cn('p-4', 'p-6') → 'p-6'
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
