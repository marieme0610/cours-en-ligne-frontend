import { FlaskConical } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * En développement, le back renvoie le jeton de l'email (AUTH_EXPOSE_DEBUG_TOKENS=true) :
 * ce raccourci évite d'aller le chercher dans le terminal. Il n'apparaît jamais en production.
 */
export function DevLink({ to, children }) {
  if (!to) return null
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-input p-4 text-left">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <FlaskConical aria-hidden="true" className="size-3.5" />
        Raccourci de développement (le lien de l’email)
      </p>
      <Link to={to} className="mt-2 inline-block text-sm font-semibold text-accent-foreground hover:underline">{children}</Link>
    </div>
  )
}
