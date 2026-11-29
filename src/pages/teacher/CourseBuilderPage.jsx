import { ArrowLeft, Check, ChevronDown, Circle, Eye, Pencil, Plus, Rocket, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { messageOf } from '@/api/client'
import { addLesson, addModule, getCourse, publishCourse } from '@/api/courses'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useApi } from '@/hooks/useApi'
import { useApiForm } from '@/hooks/useApiForm'
import { formatDuration, plural, statusLabels, statusVariants } from '@/lib/course'

function FieldError({ id, message }) {
  if (!message) return null
  return <p id={id} className="text-xs font-semibold text-destructive">{message}</p>
}

// Le formulaire « Ajouter une leçon » d'un module (non contrôlé : FormData à l'envoi)
function LessonForm({ module, onAdded }) {
  const { saving, formError, errorOf, submit } = useApiForm()
  const prefix = `lesson-${module.id}`

  async function handleSubmit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const duration = String(form.get('duration_minutes') ?? '').trim()
    const videoUrl = String(form.get('video_url') ?? '').trim()
    const result = await submit(() =>
      addLesson(module.id, {
        title: String(form.get('title') ?? '').trim(),
        content: String(form.get('content') ?? '').trim(),
        video_url: videoUrl || null,
        duration_minutes: duration ? Number(duration) : null,
      }),
    )
    if (!result.ok) return
    formElement.reset()
    onAdded(module.id, result.data)
  }

  return (
    <form className="space-y-4 border-t border-border bg-secondary/50 p-5" noValidate onSubmit={handleSubmit}>
      {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${prefix}-title`}>Titre de la leçon</Label>
        <Input id={`${prefix}-title`} name="title" placeholder="Créer un premier serveur" aria-invalid={Boolean(errorOf('title'))} />
        <FieldError message={errorOf('title')} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${prefix}-content`}>Contenu</Label>
        <Textarea id={`${prefix}-content`} name="content" rows={5} placeholder="Le contenu de la leçon…" aria-invalid={Boolean(errorOf('content'))} />
        <FieldError message={errorOf('content')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${prefix}-video`} className="flex items-baseline justify-between">Vidéo<span className="text-xs font-medium text-muted-foreground">Facultatif</span></Label>
          <Input id={`${prefix}-video`} name="video_url" type="url" placeholder="https://www.youtube.com/watch?v=…" />
          <FieldError message={errorOf('video_url')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${prefix}-duration`}>Durée (min)</Label>
          <Input id={`${prefix}-duration`} name="duration_minutes" type="number" min="1" max="600" placeholder="15" />
          <FieldError message={errorOf('duration_minutes')} />
        </div>
      </div>
      <Button type="submit" size="sm" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer la leçon'}</Button>
    </form>
  )
}

function ModuleForm({ courseId, nextNumber, onAdded }) {
  const { saving, formError, errorOf, submit } = useApiForm()

  async function handleSubmit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const title = String(new FormData(formElement).get('title') ?? '').trim()
    const result = await submit(() => addModule(courseId, title))
    if (!result.ok) return
    formElement.reset()
    onAdded(result.data)
  }

  return (
    <form className="mt-4 rounded-3xl border border-dashed border-input p-5" noValidate onSubmit={handleSubmit}>
      {formError && <Alert variant="destructive" className="mb-4"><p>{formError}</p></Alert>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="module-title">Nouveau module</Label>
          <Input id="module-title" name="title" placeholder="Déployer en production" aria-describedby="module-title-hint" aria-invalid={Boolean(errorOf('title'))} />
          <p id="module-title-hint" className="text-xs text-muted-foreground">Il sera le module {nextNumber}.</p>
          <FieldError message={errorOf('title')} />
        </div>
        <Button type="submit" variant="glass" className="sm:mb-5" disabled={saving}><Plus />{saving ? 'Ajout…' : 'Ajouter'}</Button>
      </div>
    </form>
  )
}

function ChecklistItem({ done, children }) {
  return (
    <li className={done ? 'flex items-start gap-2.5' : 'flex items-start gap-2.5 text-muted-foreground'}>
      {done ? (
        <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-success text-[#0d0e11]"><Check aria-hidden="true" className="size-3.5" strokeWidth={3.5} /></span>
      ) : (
        <Circle aria-hidden="true" className="mt-px size-5 shrink-0" />
      )}
      {children} <span className="sr-only">{done ? '(fait)' : '(à faire)'}</span>
    </li>
  )
}

export function CourseBuilderPage() {
  const { id } = useParams()
  const { data: course, error, reload, setData } = useApi(() => getCourse(id), [id])
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState('')

  if (error) return <ErrorState error={error} onRetry={reload} />
  if (!course) return <LoadingState label="Chargement du cours…" />

  const lessons = course.modules.flatMap((module) => module.lessons)
  const totalMinutes = lessons.reduce((total, lesson) => total + (lesson.duration_minutes ?? 0), 0)
  const emptyModules = course.modules.filter((module) => module.lessons.length === 0).length
  const isDraft = course.status === 'draft'
  const canPublish = isDraft && lessons.length > 0

  // Mises à jour locales : on ajoute le module ou la leçon reçus du back, sans tout recharger
  function handleModuleAdded(module) {
    setData((current) => ({ ...current, modules: [...current.modules, { ...module, lessons: [] }] }))
  }

  function handleLessonAdded(moduleId, lesson) {
    setData((current) => ({
      ...current,
      modules: current.modules.map((module) => (module.id === moduleId ? { ...module, lessons: [...module.lessons, lesson] } : module)),
    }))
  }

  async function handlePublish() {
    setPublishing(true)
    setPublishError('')
    try {
      const published = await publishCourse(course.id)
      setData((current) => ({ ...current, status: published.status, published_at: published.published_at }))
    } catch (err) {
      setPublishError(messageOf(err))
    } finally {
      setPublishing(false)
    }
  }

  return (
    <>
      <div className="mb-8">
        <Link to="/teacher/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />Mes cours
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold sm:text-4xl">{course.title}</h1>
            <p className="mt-2 text-muted-foreground">
              {plural(course.modules.length, 'module')} · {plural(lessons.length, 'leçon')}
              {totalMinutes > 0 && ` · ${formatDuration(totalMinutes)}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={statusVariants[course.status]}>{statusLabels[course.status]}</Badge>
            <Button asChild variant="outline" size="sm"><Link to={`/teacher/courses/${course.id}/edit`}><Pencil />Modifier les infos</Link></Button>
            <Button asChild variant="glass" size="sm"><Link to={`/courses/${course.id}`}><Eye />Voir la page</Link></Button>
            {course.status === 'published' && (
              <Button asChild variant="glass" size="sm"><Link to={`/teacher/courses/${course.id}/enrollments`}><Users />Inscrits</Link></Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div>
          {course.modules.length === 0 && (
            <p className="rounded-3xl bg-secondary px-5 py-4 text-sm text-muted-foreground">Commence par ajouter un module, puis ses leçons.</p>
          )}
          <ol className="space-y-4">
            {course.modules.map((module, moduleIndex) => (
              <Card as="li" key={module.id} className="overflow-hidden">
                <details open={moduleIndex === course.modules.length - 1} className="group">
                  <summary className="flex items-center gap-3 px-5 py-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-display font-semibold">{moduleIndex + 1}</span>
                    <span className="flex-1">
                      <span className="block font-display text-[15px] font-semibold">{module.title}</span>
                      <span className="block text-xs text-muted-foreground">{plural(module.lessons.length, 'leçon')}</span>
                    </span>
                    <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
                  </summary>
                  {module.lessons.length > 0 && (
                    <ul className="border-t border-border">
                      {module.lessons.map((lesson, lessonIndex) => (
                        <li key={lesson.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                          <span className="w-7 text-muted-foreground">{moduleIndex + 1}.{lessonIndex + 1}</span>
                          <span className="flex-1 font-medium">{lesson.title}</span>
                          {lesson.duration_minutes > 0 && <span className="text-xs text-muted-foreground">{formatDuration(lesson.duration_minutes)}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {course.status !== 'archived' && (
                    <details className="group/lesson border-t border-border">
                      <summary className="flex items-center gap-2 px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-secondary">
                        <Plus aria-hidden="true" className="size-4" />Ajouter une leçon
                      </summary>
                      <LessonForm module={module} onAdded={handleLessonAdded} />
                    </details>
                  )}
                </details>
              </Card>
            ))}
          </ol>

          {course.status !== 'archived' && <ModuleForm courseId={course.id} nextNumber={course.modules.length + 1} onAdded={handleModuleAdded} />}
        </div>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <Card className="relative overflow-hidden p-5">
            <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-success/30 blur-3xl" />
            {isDraft ? (
              <>
                <h2 className="relative text-lg font-semibold">Avant de publier</h2>
                <ul className="relative mt-4 space-y-3 text-sm">
                  <ChecklistItem done={course.modules.length > 0}>Au moins un module</ChecklistItem>
                  <ChecklistItem done={lessons.length > 0}>Au moins une leçon</ChecklistItem>
                  <ChecklistItem done={course.modules.length > 0 && emptyModules === 0}>
                    {emptyModules > 0 ? `${plural(emptyModules, 'module vide')} (conseillé)` : 'Aucun module vide (conseillé)'}
                  </ChecklistItem>
                </ul>
                {publishError && <Alert variant="destructive" className="relative mt-4"><p>{publishError}</p></Alert>}
                <Button className="relative mt-5 w-full" onClick={handlePublish} disabled={!canPublish || publishing}>
                  <Rocket />{publishing ? 'Publication…' : 'Publier le cours'}
                </Button>
              </>
            ) : (
              <>
                <h2 className="relative text-lg font-semibold">Cours publié</h2>
                <p className="relative mt-2 text-sm text-muted-foreground">Il est visible dans le catalogue. Tu peux encore ajouter des modules et des leçons.</p>
                <Button asChild className="relative mt-5 w-full"><Link to={`/teacher/courses/${course.id}/enrollments`}><Users />Voir les inscrits</Link></Button>
              </>
            )}
          </Card>
        </aside>
      </div>
    </>
  )
}
