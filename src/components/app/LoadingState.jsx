import { CircleAlert } from 'lucide-react'
import { messageOf } from '@/api/client'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

// Les deux états d'attente communs à toutes les pages : chargement et erreur (avec « Réessayer »)
export function LoadingState({ label = 'Chargement…' }) {
  return <p className="py-10 text-center text-muted-foreground" role="status">{label}</p>
}

export function ErrorState({ error, onRetry }) {
  return (
    <Alert variant="destructive" className="my-6">
      <CircleAlert aria-hidden="true" />
      <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
        <p>{messageOf(error)}</p>
        {onRetry && <Button size="sm" variant="glass" onClick={onRetry}>Réessayer</Button>}
      </div>
    </Alert>
  )
}
