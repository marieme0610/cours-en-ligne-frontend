import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, ListChecks, Lock, Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCourse } from '@/api/courses'
import { getMyEnrollments, updateLessonProgress } from '@/api/enrollments'
import { messageOf } from '@/api/client'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { ThemeToggle } from '@/components/brand/ThemeToggle'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useApi } from '@/hooks/useApi'
import { categoryStyle, formatDuration, plural } from '@/lib/course'
import { cn } from '@/lib/utils'

// On n'affiche un lien que s'il mène vers une page web (jamais javascript:…)
function isWebUrl(url) {
  return /^https?:\/\//.test(url ?? '')
}

// Une vidéo YouTube peut être intégrée dans la page ; les autres liens s'ouvrent dans un onglet
function youtubeEmbedUrl(url) {
  if (!isWebUrl(url)) return null
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/)
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null
}

const lessonPath = (courseId, lessonId) => `/learner/courses/${courseId}/lessons/${lessonId}`

/** Le sommaire, affiché deux fois (à droite sur grand écran, replié sous le titre sur mobile). */
function CourseOutline({ course, currentId, completedIds }) {
  return (
    <div className="space-y-3">
      {course.modules.map((module, index) => {
        const done = module.lessons.filter((lesson) => completedIds.includes(lesson.id)).length
        const finished = module.lessons.length > 0 && done === module.lessons.length
        const containsCurrent = module.lessons.some((lesson) => lesson.id === currentId)
        return (
          <details key={module.id} open={containsCurrent} className="glass group overflow-hidden rounded-2xl">
            <summary className="flex items-center gap-3 px-4 py-3">
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-semibold', finished ? 'brand' : 'bg-secondary')}>
                {finished ? <Check aria-hidden="true" className="size-4" strokeWidth={3} /> : index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-semibold">{module.title}</span>
                <span className="block text-xs text-muted-foreground">{plural(module.lessons.length, 'leçon')} · {done}/{module.lessons.length}</span>
              </span>
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <ul className="space-y-0.5 border-t border-border p-1.5">
              {module.lessons.map((lesson) => {
                const current = lesson.id === currentId
                const completed = completedIds.includes(lesson.id)
                return (
                  <li key={lesson.id}>
                    <Link
                      to={lessonPath(course.id, lesson.id)}
                      aria-current={current ? 'step' : undefined}
                      className={cn('flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors', current ? 'bg-accent font-semibold text-accent-foreground' : 'hover:bg-secondary')}
                    >
                      {completed ? (
                        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-success text-[#0d0e11]"><Check aria-label="Terminée" className="size-3" strokeWidth={3.5} /></span>
                      ) : current ? (
                        <span className="brand grid size-4 shrink-0 place-items-center rounded-full"><Play aria-label="En cours" className="size-2 fill-current" /></span>
                      ) : (
                        <span className="size-4 shrink-0 rounded-full border border-input" />
                      )}
                      <span className="flex-1">{lesson.title}</span>
                      {lesson.duration_minutes > 0 && <span className="text-xs text-muted-foreground">{formatDuration(lesson.duration_minutes)}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}
    </div>
  )
}

function NeighbourLinks({ courseId, previous, next, className }) {
  return (
    <div className={className}>
      {previous ? (
        <Button asChild variant="glass" size="sm"><Link to={lessonPath(courseId, previous.id)}><ChevronLeft />Précédente</Link></Button>
      ) : <span />}
      {next && <Button asChild size="sm"><Link to={lessonPath(courseId, next.id)}>Suivante<ChevronRight /></Link></Button>}
    </div>
  )
}

export function LessonPlayerPage() {
  const { id, lessonId } = useParams()
  const courseState = useApi(() => getCourse(id), [id])
  const enrollmentsState = useApi(() => getMyEnrollments(), [])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  if (courseState.error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState error={courseState.error} onRetry={courseState.reload} />
        <Link to="/learner/enrollments" className="text-sm font-semibold text-accent-foreground hover:underline">Retour à mes cours</Link>
      </div>
    )
  }
  if (!courseState.data || !enrollmentsState.data) return <LoadingState label="Chargement de la leçon…" />

  const course = courseState.data
  const enrollment = enrollmentsState.data.find((item) => item.course.id === course.id)

  // Pas inscrit (adresse tapée à la main) : le back n'a pas envoyé le contenu
  if (course.content_locked || !enrollment) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert variant="warning">
          <Lock aria-hidden="true" />
          <p>Cette leçon est réservée aux inscrits. Inscris-toi au cours pour l’ouvrir.</p>
        </Alert>
        <Button asChild className="mt-6"><Link to={`/courses/${course.id}`}>Voir le cours</Link></Button>
      </div>
    )
  }

  // Toutes les leçons, dans l'ordre, en une seule liste : précédente = index - 1, suivante = index + 1
  const lessons = course.modules.flatMap((module) => module.lessons)
  const index = lessons.findIndex((lesson) => lesson.id === lessonId)
  if (index === -1) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert variant="destructive"><p>Leçon introuvable dans ce cours.</p></Alert>
        <Button asChild className="mt-6"><Link to={`/courses/${course.id}`}>Voir le cours</Link></Button>
      </div>
    )
  }

  const lesson = lessons[index]
  const previous = lessons[index - 1]
  const next = lessons[index + 1]
  const moduleIndex = course.modules.findIndex((module) => module.id === lesson.module_id)
  const module = course.modules[moduleIndex]
  const completedIds = enrollment.completed_lesson_ids ?? []
  const completed = completedIds.includes(lesson.id)
  const color = categoryStyle(course.category).color
  const embedUrl = youtubeEmbedUrl(lesson.video_url)

  async function handleToggle() {
    setSaving(true)
    setSaveError('')
    try {
      const result = await updateLessonProgress(enrollment.id, lesson.id, completed ? 'in_progress' : 'completed')
      // On met à jour l'inscription sans tout recharger : nouveau tableau, jamais de push (React compare les références)
      enrollmentsState.setData((list) =>
        list.map((item) => {
          if (item.id !== enrollment.id) return item
          const others = item.completed_lesson_ids.filter((lessonIdItem) => lessonIdItem !== lesson.id)
          return {
            ...item,
            status: result.enrollment.status,
            progress: result.enrollment.progress,
            completed_lesson_ids: completed ? others : [...others, lesson.id],
          }
        }),
      )
    } catch (error) {
      setSaveError(messageOf(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen">
      {/* Barre flottante : retour, cours, progression, leçons voisines */}
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="glass mx-auto flex h-16 max-w-7xl items-center gap-3 rounded-full px-2">
          <Link to={`/courses/${course.id}`} aria-label="Retour au cours" className="glass grid size-11 shrink-0 place-items-center rounded-full">
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
          <div className="min-w-0 flex-1 px-1">
            <p className="truncate text-sm font-semibold">{course.title}</p>
            <div className="mt-1.5 flex max-w-xs items-center gap-2">
              <Progress value={enrollment.progress.percent} color={color} label="Progression dans le cours" />
              <span className="shrink-0 text-xs text-muted-foreground">{enrollment.progress.percent} %</span>
            </div>
          </div>
          <NeighbourLinks courseId={course.id} previous={previous} next={next} className="hidden gap-2 sm:flex" />
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <article className="min-w-0">
          {module && <p className="text-sm text-muted-foreground">Module {moduleIndex + 1} · {module.title}</p>}
          <h1 className="mt-2 text-3xl leading-tight font-semibold sm:text-5xl">{lesson.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Leçon {index + 1} sur {lessons.length}
            {lesson.duration_minutes > 0 && ` · environ ${formatDuration(lesson.duration_minutes)}`}
          </p>

          {/* Sommaire sur mobile : replié sous le titre */}
          <details className="mt-6 lg:hidden">
            <summary className="glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
              <ListChecks aria-hidden="true" className="size-4" />Sommaire du cours
            </summary>
            <div className="mt-3"><CourseOutline course={course} currentId={lesson.id} completedIds={completedIds} /></div>
          </details>

          {embedUrl && (
            <div className="glass relative mt-8 aspect-video overflow-hidden rounded-3xl">
              <iframe
                src={embedUrl}
                title={`Vidéo : ${lesson.title}`}
                className="absolute inset-0 size-full"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
          {!embedUrl && isWebUrl(lesson.video_url) && (
            <Button asChild variant="glass" className="mt-8">
              <a href={lesson.video_url} target="_blank" rel="noopener noreferrer"><ExternalLink />Voir la vidéo</a>
            </Button>
          )}

          {/* React échappe le texte (comme {{ }} en Blade) : un <script> dans une leçon s'affiche sans s'exécuter */}
          <div className="mt-8 max-w-[68ch] text-lg leading-relaxed whitespace-pre-line text-foreground/90">{lesson.content}</div>

          <Card className="mt-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{completed ? 'Leçon terminée. Bravo !' : 'Tu as fini cette leçon ?'}</p>
              {saveError && <p className="mt-1 text-sm text-destructive">{saveError}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant={completed ? 'glass' : 'default'} onClick={handleToggle} disabled={saving}>
                {completed ? <RotateCcw /> : <Check />}
                {saving ? 'Enregistrement…' : completed ? 'Marquer comme non terminée' : 'Marquer comme terminée'}
              </Button>
              {completed && next && <Button asChild><Link to={lessonPath(course.id, next.id)}>Leçon suivante<ChevronRight /></Link></Button>}
            </div>
          </Card>

          {enrollment.progress.percent === 100 && (
            <Alert variant="success" className="mt-6"><p>Tu as terminé toutes les leçons de ce cours. Félicitations !</p></Alert>
          )}

          <NeighbourLinks courseId={course.id} previous={previous} next={next} className="mt-6 flex justify-between gap-3 sm:hidden" />
        </article>

        <aside aria-label="Sommaire du cours" className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <h2 className="mb-3 text-lg font-semibold">Sommaire</h2>
          <CourseOutline course={course} currentId={lesson.id} completedIds={completedIds} />
        </aside>
      </div>
    </div>
  )
}
