import { CalendarClock, MonitorPlay, Plus, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { messageOf } from '@/api/client'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { CopyLinkButton } from '@/features/live/CopyLinkButton'
import { LiveField as Field } from '@/features/live/LiveField'
import { LiveStatusBadge } from '@/features/live/LiveStatusBadge'
import { listMyLives, scheduleLive } from '@/features/live/liveApi'
import { accessModes, formatDuration, formatLiveDate } from '@/features/live/liveFormat'

// Transforme le formulaire en données pour l'API (les champs vides ne sont pas envoyés)
function toScheduleInput(form) {
  const input = {
    title: String(form.get('title') ?? '').trim(),
    // datetime-local donne l'heure locale ("2026-11-28T15:00") : on l'envoie en UTC (ISO)
    scheduled_at: form.get('scheduled_at') ? new Date(form.get('scheduled_at')).toISOString() : '',
    duration_minutes: Number(form.get('duration_minutes') || 60),
  }
  const description = String(form.get('description') ?? '').trim()
  if (description) input.description = description
  if (form.get('max_participants')) input.max_participants = Number(form.get('max_participants'))
  input.access_mode = String(form.get('access_mode') ?? 'waiting_room')
  return input
}

function PlanLiveForm({ onPlanned }) {
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    setSaving(true)
    setFieldErrors({})
    setFormError('')
    try {
      const live = await scheduleLive(toScheduleInput(new FormData(formElement)))
      formElement.reset()
      onPlanned(live)
    } catch (error) {
      if (error.code === 'VALIDATION_ERROR') setFieldErrors(error.details?.fieldErrors ?? {})
      else setFormError(messageOf(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Planifier un live</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}

          <Field id="live-title" label="Titre" error={fieldErrors.title?.[0]}>
            <Input id="live-title" name="title" placeholder="Questions-réponses sur Node.js" aria-invalid={Boolean(fieldErrors.title)} required />
          </Field>

          <Field id="live-description" label="Description" optional error={fieldErrors.description?.[0]}>
            <Textarea id="live-description" name="description" rows={3} />
          </Field>

          <Field id="live-date" label="Date et heure" error={fieldErrors.scheduled_at?.[0]}>
            <Input id="live-date" name="scheduled_at" type="datetime-local" aria-invalid={Boolean(fieldErrors.scheduled_at)} required />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field id="live-duration" label="Durée (min)" error={fieldErrors.duration_minutes?.[0]}>
              <Input id="live-duration" name="duration_minutes" type="number" min={15} max={480} step={15} defaultValue={60} />
            </Field>
            <Field id="live-max" label="Places" optional error={fieldErrors.max_participants?.[0]}>
              <Input id="live-max" name="max_participants" type="number" min={1} max={500} />
            </Field>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold">Qui peut entrer ?</legend>
            <div className="mt-2 space-y-2">
              {Object.entries(accessModes).map(([value, mode]) => (
                <label key={value} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-input bg-secondary px-4 py-3 transition-colors hover:border-primary/40 has-[:checked]:border-primary has-[:checked]:bg-accent">
                  <input type="radio" name="access_mode" value={value} defaultChecked={value === 'waiting_room'} className="mt-1 accent-primary" />
                  <span>
                    <span className="block text-sm font-semibold">{mode.label}</span>
                    <span className="block text-xs text-muted-foreground">{mode.description}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Dans tous les cas, les apprenants qui suivent tes cours entrent directement.</p>
          </fieldset>

          <Button type="submit" className="w-full" disabled={saving}>
            <Plus aria-hidden="true" />
            {saving ? 'Planification…' : 'Planifier le live'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function LiveItem({ live }) {
  return (
    <Card as="li" className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <LiveStatusBadge status={live.status} />
            <span className="text-xs font-semibold text-muted-foreground">{accessModes[live.access_mode]?.label}</span>
          </div>
          <h3 className="mt-2 text-lg font-semibold">{live.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarClock aria-hidden="true" className="size-4" />
            {formatLiveDate(live.scheduled_at)} · {formatDuration(live.duration_minutes)}
          </p>
        </div>
        <Button asChild size="sm" variant={live.status === 'ended' ? 'outline' : 'default'}>
          <Link to={`/teacher/lives/${live.id}`}>
            <MonitorPlay aria-hidden="true" />
            {live.status === 'ended' ? 'Voir' : 'Ouvrir la console'}
          </Link>
        </Button>
      </div>

      {live.status !== 'ended' && live.access_mode === 'enrolled' && (
        <p className="mt-4 rounded-2xl bg-secondary px-3 py-2 text-sm text-muted-foreground">Pas de lien public : tes apprenants le trouvent dans leur espace, onglet Lives.</p>
      )}
      {live.status !== 'ended' && live.access_mode !== 'enrolled' && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-secondary px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{live.join_url}</span>
          <CopyLinkButton url={live.join_url} />
        </div>
      )}
    </Card>
  )
}

export function TeacherLivesPage() {
  const [lives, setLives] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const data = await listMyLives()
        if (!ignore) setLives(data)
      } catch (err) {
        if (!ignore) setError(messageOf(err))
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [])

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold sm:text-4xl">Cours en direct</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Planifie un live, partage le lien d’invitation, puis fais entrer tes participants.</p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1fr_24rem]">
        <section aria-label="Mes lives">
          {loading && <p className="text-muted-foreground">Chargement des lives…</p>}
          {error && <Alert variant="destructive"><p>{error}</p></Alert>}
          {!loading && !error && lives.length === 0 && (
            <Card className="flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
                <Video aria-hidden="true" className="size-6" />
              </span>
              <h2 className="mt-5 text-lg font-semibold">Aucun live pour l’instant</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">Planifie ton premier live avec le formulaire : tu obtiendras un lien à partager.</p>
            </Card>
          )}
          {lives.length > 0 && (
            <ul className="space-y-4">
              {lives.map((live) => (
                <LiveItem key={live.id} live={live} />
              ))}
            </ul>
          )}
        </section>

        <aside className="order-first lg:order-none">
          <PlanLiveForm onPlanned={(live) => setLives((current) => [live, ...current])} />
        </aside>
      </div>
    </>
  )
}
