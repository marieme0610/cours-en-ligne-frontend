import { ArrowLeft, Check, DoorOpen, MonitorUp, Play, Square, Users, X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { messageOf } from '@/api/client'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CopyLinkButton } from '@/features/live/CopyLinkButton'
import { LiveRoom } from '@/features/live/LiveRoom'
import { LiveStatusBadge } from '@/features/live/LiveStatusBadge'
import { admitParticipant, decidePresentation, endLive, getLive, startLive } from '@/features/live/liveApi'
import { accessModes, formatLiveDate } from '@/features/live/liveFormat'
import { useAuth } from '@/auth/AuthContext'
import { initialsOf } from '@/lib/user'
import { usePolling } from '@/features/live/usePolling'

// La salle d'attente est relue toutes les 4 secondes
const REFRESH_MS = 4000

function PanelSection({ title, icon: Icon, count, children }) {
  return (
    <section className="border-t border-border px-4 py-4 first:border-t-0">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
        {title}
        {count > 0 && <span className="ml-auto rounded-full bg-secondary px-2 text-xs">{count}</span>}
      </h2>
      <div className="mt-3 space-y-2">{children}</div>
    </section>
  )
}

function PersonRow({ name, children }) {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar initials={initialsOf(name)} size="sm" />
      <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
      {children}
    </div>
  )
}

export function LiveConsolePage() {
  const { sessionId } = useParams()
  const { user } = useAuth()
  const [live, setLive] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [connection, setConnection] = useState(null) // { url, token } quand le formateur est dans la salle
  const [busy, setBusy] = useState('') // l'action en cours : 'start', 'end', ou l'id d'une ligne
  const [actionError, setActionError] = useState('')
  const [confirmEnd, setConfirmEnd] = useState(false)

  const refresh = useCallback(async () => {
    try {
      setLive(await getLive(sessionId))
      setLoadError('')
    } catch (error) {
      // Session terminée : le client HTTP le signale, et ProtectedRoute renvoie vers la connexion
      setLoadError(messageOf(error))
    }
  }, [sessionId])

  // Première lecture tout de suite, puis toutes les 4 secondes tant que le live n'est pas terminé
  usePolling(refresh, REFRESH_MS, live?.status !== 'ended')

  // Exécute une action, affiche son erreur éventuelle, puis relit le live
  async function run(key, action) {
    setBusy(key)
    setActionError('')
    try {
      await action()
      await refresh()
    } catch (error) {
      setActionError(messageOf(error))
    } finally {
      setBusy('')
    }
  }

  function handleStart() {
    return run('start', async () => {
      const result = await startLive(sessionId)
      setConnection(result.livekit)
    })
  }

  function handleEnd() {
    return run('end', async () => {
      await endLive(sessionId)
      setConnection(null)
      setConfirmEnd(false)
    })
  }

  if (!live) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        {loadError ? <Alert variant="destructive"><p>{loadError}</p></Alert> : <p className="text-muted-foreground">Chargement du live…</p>}
        <Link to="/teacher/lives" className="mt-4 inline-block text-sm font-semibold text-accent-foreground hover:underline">Retour à mes lives</Link>
      </main>
    )
  }

  // Seul le formateur qui anime le live le démarre (un administrateur peut suivre et modérer)
  const isHost = user?.id === live.host_id
  const waiting = live.participants.filter((participant) => participant.status === 'waiting')
  const admitted = live.participants.filter((participant) => participant.status === 'admitted')
  const pendingRequests = live.presentation_requests.filter((request) => request.status === 'pending')

  return (
    <div className="flex h-screen flex-col">
      <header className="glass m-3 mb-0 flex flex-wrap items-center gap-3 rounded-[1.75rem] px-3 py-2 sm:px-4">
        <Link to="/teacher/lives" aria-label="Retour à mes lives" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-secondary">
          <ArrowLeft aria-hidden="true" className="size-4" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-lg font-semibold">{live.title}</h1>
            <LiveStatusBadge status={live.status} />
          </div>
          <p className="text-xs text-muted-foreground">{formatLiveDate(live.scheduled_at)} · {accessModes[live.access_mode]?.label}</p>
        </div>

        {isHost && live.status !== 'ended' && !connection && (
          <Button onClick={handleStart} disabled={busy === 'start'}>
            <Play aria-hidden="true" />
            {busy === 'start' ? 'Ouverture…' : live.status === 'live' ? 'Rejoindre la salle' : 'Démarrer le live'}
          </Button>
        )}
        {live.status !== 'ended' && !confirmEnd && (
          <Button variant="destructive" onClick={() => setConfirmEnd(true)}>
            <Square aria-hidden="true" />
            Terminer
          </Button>
        )}
        {confirmEnd && (
          <div className="flex items-center gap-2">
            <span className="text-sm">Fermer la salle pour tout le monde ?</span>
            <Button variant="destructive" size="sm" onClick={handleEnd} disabled={busy === 'end'}>
              {busy === 'end' ? 'Fermeture…' : 'Oui, terminer'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmEnd(false)}>Annuler</Button>
          </div>
        )}
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-4 p-4 lg:grid-cols-[1fr_21rem]">
        <main className="min-h-[24rem]">
          {actionError && <Alert variant="destructive" className="mb-3"><p>{actionError}</p></Alert>}

          {connection ? (
            <LiveRoom
              url={connection.url}
              token={connection.token}
              publishOnJoin
              onLeave={() => setConnection(null)}
              onError={(error) => setActionError(`Connexion vidéo impossible : ${error.message}`)}
            />
          ) : (
            <Card className="grid h-full place-items-center p-8 text-center">
              <div className="max-w-md">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
                  <MonitorUp aria-hidden="true" className="size-6" />
                </span>
                {live.status === 'ended' && <p className="mt-4 font-semibold">Ce live est terminé.</p>}
                {live.status === 'scheduled' && (
                  <p className="mt-4 text-muted-foreground">
                    {isHost
                      ? 'Tes participants attendent le démarrage. Démarre le live pour ouvrir la salle vidéo.'
                      : 'Le formateur n’a pas encore démarré ce live.'}
                  </p>
                )}
                {live.status === 'live' && (
                  <p className="mt-4 text-muted-foreground">
                    {isHost ? 'Le live est en cours. Rejoins la salle pour animer.' : 'Le live est en cours. Tu peux modérer les demandes à droite.'}
                  </p>
                )}
              </div>
            </Card>
          )}
        </main>

        <aside className="min-h-0 overflow-y-auto">
          <Card>
            {live.status !== 'ended' && live.access_mode !== 'enrolled' && (
              <PanelSection title="Lien d’invitation" icon={DoorOpen}>
                <p className="truncate rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">{live.join_url}</p>
                <CopyLinkButton url={live.join_url} />
              </PanelSection>
            )}

            {/* Il n'y a des personnes en attente qu'avec le mode « salle d'attente » (ou après un changement de mode) */}
            {(live.access_mode === 'waiting_room' || waiting.length > 0) && (
            <PanelSection title="Salle d’attente" icon={DoorOpen} count={waiting.length}>
              {waiting.length === 0 && <p className="text-sm text-muted-foreground">Personne n’attend.</p>}
              {waiting.map((participant) => (
                <PersonRow key={participant.id} name={participant.name}>
                  <Button
                    size="sm"
                    disabled={live.status === 'ended' || busy === participant.id}
                    onClick={() => run(participant.id, () => admitParticipant(sessionId, participant.id))}
                  >
                    Faire entrer
                  </Button>
                </PersonRow>
              ))}
            </PanelSection>
            )}

            <PanelSection title="Demandes de présentation" icon={MonitorUp} count={pendingRequests.length}>
              {pendingRequests.length === 0 && <p className="text-sm text-muted-foreground">Aucune demande.</p>}
              {pendingRequests.map((request) => (
                <PersonRow key={request.id} name={request.participant_name ?? 'Participant'}>
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label="Accepter"
                    title="Accepter"
                    disabled={busy === request.id}
                    onClick={() => run(request.id, () => decidePresentation(sessionId, request.id, true))}
                  >
                    <Check aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Refuser"
                    title="Refuser"
                    disabled={busy === request.id}
                    onClick={() => run(request.id, () => decidePresentation(sessionId, request.id, false))}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </PersonRow>
              ))}
            </PanelSection>

            <PanelSection title="Admis" icon={Users} count={admitted.length}>
              {admitted.length === 0 && <p className="text-sm text-muted-foreground">Personne pour l’instant.</p>}
              {admitted.map((participant) => (
                <PersonRow key={participant.id} name={participant.name} />
              ))}
            </PanelSection>
          </Card>
        </aside>
      </div>
    </div>
  )
}
