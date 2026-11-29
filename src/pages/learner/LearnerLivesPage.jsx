import { CalendarClock, Radio, Video } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { messageOf } from '@/api/client'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LiveStatusBadge } from '@/features/live/LiveStatusBadge'
import { learnerJoinLive, listAvailableLives } from '@/features/live/liveApi'
import { formatDuration, formatLiveDate, ticketKey } from '@/features/live/liveFormat'
import { useApi } from '@/hooks/useApi'

function LiveRow({ live }) {
  const navigate = useNavigate()
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')

  // L'apprenant reçoit un ticket déjà admis, puis la page du live s'occupe de la connexion vidéo
  async function handleJoin() {
    setJoining(true)
    setError('')
    try {
      const { ticket, slug } = await learnerJoinLive(live.id)
      sessionStorage.setItem(ticketKey(slug), ticket)
      navigate(`/live/${slug}`)
    } catch (err) {
      setError(messageOf(err))
      setJoining(false)
    }
  }

  return (
    <Card as="li" className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <span className={live.status === 'live' ? 'brand grid size-12 shrink-0 place-items-center rounded-2xl' : 'grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary'}>
        {live.status === 'live' ? <Radio aria-hidden="true" className="size-5" /> : <Video aria-hidden="true" className="size-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <LiveStatusBadge status={live.status} />
        <h2 className="mt-1.5 text-lg font-semibold">{live.title}</h2>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarClock aria-hidden="true" className="size-4" />
          {formatLiveDate(live.scheduled_at)} · {formatDuration(live.duration_minutes)}
        </p>
        {error && <Alert variant="destructive" className="mt-3"><p>{error}</p></Alert>}
      </div>
      <Button onClick={handleJoin} disabled={joining} variant={live.status === 'live' ? 'default' : 'glass'}>
        {joining ? 'Connexion…' : live.status === 'live' ? 'Rejoindre maintenant' : 'Attendre le début'}
      </Button>
    </Card>
  )
}

export function LearnerLivesPage() {
  const { data, loading, error, reload } = useApi(() => listAvailableLives(), [])

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold sm:text-4xl">Lives</h1>
        <p className="mt-2 text-muted-foreground">Les cours en direct de tes formateurs. Tu entres directement, sans salle d’attente.</p>
      </div>
      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingState label="Chargement des lives…" />}
      {data && data.length === 0 && (
        <Card className="flex flex-col items-center px-6 py-14 text-center">
          <span className="brand grid size-14 place-items-center rounded-2xl"><Video aria-hidden="true" className="size-6" /></span>
          <h2 className="mt-5 text-lg font-semibold">Aucun live prévu pour l’instant</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">Quand un formateur dont tu suis un cours planifie un live, il apparaît ici.</p>
        </Card>
      )}
      {data && data.length > 0 && (
        <ul className="space-y-4">
          {data.map((live) => <LiveRow key={live.id} live={live} />)}
        </ul>
      )}
    </>
  )
}
