import { CalendarClock, Hourglass, Lock, Mail, MonitorUp, UserRound } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useLocalParticipantPermissions } from '@livekit/components-react'
import { messageOf } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'
import { IconInput } from '@/components/app/IconInput'
import { Logo } from '@/components/brand/Logo'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LiveRoom } from '@/features/live/LiveRoom'
import { canShareScreen } from '@/features/live/livePermissions'
import { LiveStatusBadge } from '@/features/live/LiveStatusBadge'
import { getParticipantToken, getPublicLive, joinLive, learnerJoinLive, requestPresentation } from '@/features/live/liveApi'
import { LiveField as Field } from '@/features/live/LiveField'
import { formatLiveDate, ticketKey } from '@/features/live/liveFormat'
import { usePolling } from '@/features/live/usePolling'

// La salle d'attente redemande un jeton toutes les 4 secondes
const POLL_MS = 4000

// Le ticket vit dans sessionStorage : il survit à un rechargement, mais disparaît à la fermeture de l'onglet

// Le bouton « Demander à présenter » est dans la salle : il lit les permissions LiveKit
// et disparaît tout seul quand le formateur accepte.
function PresentationRequestButton({ ticket }) {
  const permissions = useLocalParticipantPermissions()
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  if (canShareScreen(permissions)) return null

  async function handleRequest() {
    setState('sending')
    setError('')
    try {
      await requestPresentation(ticket)
      setState('sent')
    } catch (err) {
      setError(messageOf(err))
      setState('error')
    }
  }

  return (
    <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2">
      <Button size="sm" variant="outline" onClick={handleRequest} disabled={state === 'sending' || state === 'sent'}>
        <MonitorUp aria-hidden="true" />
        {state === 'sent' ? 'Demande envoyée' : 'Demander à présenter'}
      </Button>
      {error && <p className="rounded-lg bg-background px-3 py-1.5 text-xs text-destructive">{error}</p>}
    </div>
  )
}

// Accès direct pour un apprenant connecté qui suit les cours du formateur (pas de salle d'attente)
function AccountJoin({ liveId, onJoined }) {
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')

  async function handleJoin() {
    setJoining(true)
    setError('')
    try {
      const result = await learnerJoinLive(liveId)
      onJoined(result.ticket)
    } catch (err) {
      setError(messageOf(err))
      setJoining(false)
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <Button className="w-full" onClick={handleJoin} disabled={joining}>
        <UserRound aria-hidden="true" />
        {joining ? 'Connexion…' : 'Rejoindre avec mon compte'}
      </Button>
      {error && <Alert variant="warning"><p>{error}</p></Alert>}
    </div>
  )
}

// Le live est réservé aux apprenants des cours du formateur : pas de formulaire invité
function PrivateNotice({ user }) {
  const location = useLocation()
  return (
    <Alert variant="warning" className="mt-6">
      <Lock aria-hidden="true" />
      <p>
        Ce live est réservé aux apprenants qui suivent les cours du formateur.{' '}
        {!user && <Link to="/login" state={{ from: location.pathname }} className="font-semibold underline">Se connecter</Link>}
      </p>
    </Alert>
  )
}

function JoinForm({ onJoined, slug, notice }) {
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setFieldErrors({})
    setFormError('')
    try {
      const result = await joinLive(slug, {
        name: String(form.get('name') ?? '').trim(),
        email: String(form.get('email') ?? '').trim(),
      })
      onJoined(result.ticket)
    } catch (error) {
      if (error.code === 'VALIDATION_ERROR') setFieldErrors(error.details?.fieldErrors ?? {})
      else setFormError(messageOf(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit}>
      {notice && <Alert variant="warning"><p>{notice}</p></Alert>}
      {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
      <Field id="guest-name" label="Ton nom" error={fieldErrors.name?.[0]}>
        <IconInput icon={UserRound} id="guest-name" name="name" autoComplete="name" placeholder="Awa Ndiaye" aria-invalid={Boolean(fieldErrors.name)} />
      </Field>
      <Field id="guest-email" label="Ton adresse email" error={fieldErrors.email?.[0]}>
        <IconInput icon={Mail} id="guest-email" name="email" type="email" autoComplete="email" placeholder="awa@example.sn" aria-invalid={Boolean(fieldErrors.email)} />
      </Field>
      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? 'Envoi…' : 'Rejoindre la salle d’attente'}
      </Button>
    </form>
  )
}

export function LiveJoinPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const isLearner = user?.role === 'learner'
  const [info, setInfo] = useState(null)
  const [infoError, setInfoError] = useState('')
  const [ticket, setTicket] = useState(() => sessionStorage.getItem(ticketKey(slug)))
  // form | waiting | room | left | ended
  const [phase, setPhase] = useState(() => (sessionStorage.getItem(ticketKey(slug)) ? 'waiting' : 'form'))
  const [waitingMessage, setWaitingMessage] = useState('Connexion à la salle d’attente…')
  const [notice, setNotice] = useState('')
  const [connection, setConnection] = useState(null)
  const [roomError, setRoomError] = useState('')

  useEffect(() => {
    let ignore = false
    getPublicLive(slug)
      .then((data) => {
        if (ignore) return
        setInfo(data)
        if (data.status === 'ended') setPhase('ended')
      })
      .catch((error) => {
        if (!ignore) setInfoError(messageOf(error))
      })
    return () => {
      ignore = true
    }
  }, [slug])

  const forgetTicket = useCallback(() => {
    sessionStorage.removeItem(ticketKey(slug))
    setTicket(null)
  }, [slug])

  function handleJoined(newTicket) {
    sessionStorage.setItem(ticketKey(slug), newTicket)
    setTicket(newTicket)
    setNotice('')
    setPhase('waiting')
  }

  // Salle d'attente : on redemande un jeton jusqu'à ce que le formateur nous fasse entrer
  const askForToken = useCallback(async () => {
    try {
      const result = await getParticipantToken(ticket)
      setConnection(result)
      setRoomError('')
      setPhase('room')
    } catch (error) {
      if (error.code === 'LIVE_NOT_STARTED') setWaitingMessage('Le live n’a pas encore commencé. Cette page se met à jour toute seule dès que le formateur le démarre.')
      else if (error.code === 'LIVE_WAITING_ROOM') setWaitingMessage('Le formateur va te faire entrer dans un instant.')
      else if (error.code === 'LIVE_ENDED') {
        forgetTicket()
        setPhase('ended')
      } else if (error.status === 401) {
        // Ticket remplacé (même email utilisé ailleurs) : on recommence
        forgetTicket()
        setNotice('Ta place a été reprise depuis un autre appareil. Rejoins à nouveau la salle d’attente.')
        setPhase('form')
      } else setWaitingMessage(messageOf(error))
    }
  }, [ticket, forgetTicket])

  usePolling(askForToken, POLL_MS, phase === 'waiting' && Boolean(ticket))

  if (phase === 'room' && connection) {
    return (
      <div className="flex h-screen flex-col gap-3 p-3">
        <header className="flex items-center gap-3 px-1">
          <Logo />
          <span className="truncate font-semibold">{info?.title}</span>
          <span className="ml-auto"><LiveStatusBadge status="live" /></span>
        </header>
        {roomError && <Alert variant="destructive"><p>{roomError}</p></Alert>}
        <div className="min-h-0 flex-1">
          <LiveRoom
            url={connection.url}
            token={connection.token}
            onLeave={() => {
              setConnection(null)
              setPhase('left')
            }}
            onError={(error) => setRoomError(`Connexion vidéo impossible : ${error.message}`)}
          >
            <PresentationRequestButton ticket={ticket} />
          </LiveRoom>
        </div>
      </div>
    )
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
      <Logo />
      <Card className="mt-8 p-6 sm:p-8">
        {infoError && <Alert variant="destructive"><p>{infoError}</p></Alert>}
        {!info && !infoError && <p className="text-muted-foreground">Chargement du live…</p>}

        {info && (
          <>
            <LiveStatusBadge status={info.status} />
            <h1 className="mt-3 text-2xl font-semibold">{info.title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarClock aria-hidden="true" className="size-4" />
              {formatLiveDate(info.scheduled_at)}
              {info.host_name && ` · avec ${info.host_name}`}
            </p>
            {info.description && <p className="mt-4 text-sm leading-relaxed whitespace-pre-line">{info.description}</p>}

            {phase === 'form' && info.access_mode === 'enrolled' && (
              isLearner ? <AccountJoin liveId={info.id} onJoined={handleJoined} /> : <PrivateNotice user={user} />
            )}
            {phase === 'form' && info.access_mode !== 'enrolled' && (
              <>
                {isLearner && (
                  <>
                    <AccountJoin liveId={info.id} onJoined={handleJoined} />
                    <p className="mt-5 text-center text-xs text-muted-foreground">ou, comme invité</p>
                  </>
                )}
                <JoinForm slug={slug} onJoined={handleJoined} notice={notice} />
              </>
            )}

            {phase === 'waiting' && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-secondary p-4">
                <Hourglass aria-hidden="true" className="mt-0.5 size-5 shrink-0 animate-pulse text-accent-foreground" />
                <p className="text-sm" role="status">{waitingMessage}</p>
              </div>
            )}

            {phase === 'left' && (
              <div className="mt-6 space-y-3">
                <p className="text-sm text-muted-foreground">Tu as quitté la salle (ou le formateur l’a fermée).</p>
                <Button onClick={() => setPhase('waiting')}>Revenir dans le live</Button>
              </div>
            )}

            {phase === 'ended' && <Alert variant="default" className="mt-6"><p>Ce live est terminé. Merci d’avoir participé !</p></Alert>}
          </>
        )}
      </Card>
    </main>
  )
}
