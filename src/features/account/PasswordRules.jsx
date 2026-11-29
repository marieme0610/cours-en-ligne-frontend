import { Check, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

// Les mêmes règles que le passwordSchema Zod du back
const rules = [
  { label: '8 caractères minimum', test: (value) => value.length >= 8 },
  { label: 'Une majuscule', test: (value) => /[A-Z]/.test(value) },
  { label: 'Une minuscule', test: (value) => /[a-z]/.test(value) },
  { label: 'Un chiffre', test: (value) => /[0-9]/.test(value) },
]

/** Les règles du mot de passe, cochées en direct pendant la saisie. */
export function PasswordRules({ value }) {
  const results = rules.map((rule) => ({ ...rule, ok: rule.test(value) }))
  return (
    <div className="rounded-2xl bg-secondary p-3.5">
      <div className="flex gap-1.5" aria-hidden="true">
        {results.map((rule) => (
          <span key={rule.label} className={cn('h-1.5 flex-1 rounded-full', rule.ok ? 'brand' : 'bg-input')} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
        {results.map((rule) => (
          <li key={rule.label} className={cn('flex items-center gap-1.5', rule.ok ? 'text-success' : 'text-muted-foreground')}>
            {rule.ok ? <Check aria-hidden="true" className="size-3.5" strokeWidth={3} /> : <Circle aria-hidden="true" className="size-3" />}
            {rule.label}
            <span className="sr-only">{rule.ok ? ' : respecté' : ' : pas encore'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
