import { Award, BookOpen, CheckCircle2, Compass, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { listCourses } from '@/api/courses'
import { getMyEnrollments } from '@/api/enrollments'
import { useAuth } from '@/auth/AuthContext'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { StatCard } from '@/components/app/StatCard'
import { CourseArt } from '@/components/brand/CourseArt'
import { CourseCard } from '@/components/course/CourseCard'
import { EnrolledCourseCard } from '@/components/course/EnrolledCourseCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useApi } from '@/hooks/useApi'
import { categoryStyle } from '@/lib/course'

export function LearnerDashboardPage() {
  const { user } = useAuth()
  const firstName = user?.name.split(' ')[0] ?? ''
  const enrollmentsState = useApi(() => getMyEnrollments(), [])
  const catalog = useApi(() => listCourses({ per_page: 12 }), [])

  if (enrollmentsState.error) return <ErrorState error={enrollmentsState.error} onRetry={enrollmentsState.reload} />
  if (!enrollmentsState.data) return <LoadingState label="Chargement de ton espace…" />

  const enrollments = enrollmentsState.data
  const active = enrollments.filter((enrollment) => enrollment.status !== 'completed')
  // Le cours à reprendre : le plus récent parmi ceux en cours (la liste arrive du plus récent au plus ancien)
  const resume = active[0]
  const lessonsDone = enrollments.reduce((total, enrollment) => total + enrollment.progress.completed_lessons, 0)
  const lessonsTotal = enrollments.reduce((total, enrollment) => total + enrollment.progress.total_lessons, 0)
  const overall = lessonsTotal === 0 ? 0 : Math.round((lessonsDone / lessonsTotal) * 100)
  // À découvrir : des cours publiés que je ne suis pas encore
  const enrolledIds = enrollments.map((enrollment) => enrollment.course.id)
  const suggestions = (catalog.data?.data ?? []).filter((course) => !enrolledIds.includes(course.id)).slice(0, 3)

  return (
    <>
      <h1 className="text-3xl font-semibold sm:text-4xl">Bonjour {firstName}</h1>
      <p className="mt-2 text-muted-foreground">Voici où tu en es.</p>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {resume ? (
          <Card as="section" aria-labelledby="resume-title" className="grid overflow-hidden p-2 sm:grid-cols-[15rem_1fr] lg:col-span-2 lg:row-span-2">
            <CourseArt color={categoryStyle(resume.course.category).color} className="h-44 w-full rounded-[1.4rem] sm:h-full" />
            <div className="flex flex-col p-5">
              <p className="text-sm text-muted-foreground">Reprendre</p>
              <h2 id="resume-title" className="mt-1 text-2xl font-semibold">{resume.course.title}</h2>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={resume.progress.percent} color={categoryStyle(resume.course.category).color} label="Progression dans le cours" />
                <span className="shrink-0 text-sm font-semibold">{resume.progress.percent} %</span>
              </div>
              {resume.next_lessons.length > 0 && (
                <ol className="mt-5 space-y-1.5 text-sm">
                  {resume.next_lessons.map((lesson, index) => (
                    <li key={lesson.id} className={index === 0 ? 'flex items-center gap-2.5 rounded-xl bg-accent px-3 py-2 font-semibold text-accent-foreground' : 'flex items-center gap-2.5 rounded-xl px-3 py-2 text-muted-foreground'}>
                      <span className={index === 0 ? 'size-1.5 rounded-full bg-primary' : 'size-1.5 rounded-full bg-muted-foreground/40'} />
                      {lesson.title}
                    </li>
                  ))}
                </ol>
              )}
              <Button asChild className="mt-6 self-start">
                <Link to={resume.next_lessons[0] ? `/learner/courses/${resume.course.id}/lessons/${resume.next_lessons[0].id}` : `/courses/${resume.course.id}`}>
                  <PlayCircle />Continuer
                </Link>
              </Button>
            </div>
          </Card>
        ) : (
          <Card as="section" className="flex flex-col items-start justify-center p-8 lg:col-span-2 lg:row-span-2">
            <span className="brand grid size-12 place-items-center rounded-2xl"><Compass aria-hidden="true" className="size-6" /></span>
            <h2 className="mt-5 text-2xl font-semibold">{enrollments.length ? 'Tous tes cours sont terminés !' : 'Commence ton premier cours'}</h2>
            <p className="mt-2 max-w-md text-muted-foreground">Choisis un cours dans le catalogue : ta progression s’affichera ici.</p>
            <Button asChild className="mt-6"><Link to="/catalog">Voir le catalogue</Link></Button>
          </Card>
        )}

        <Card as="section" aria-labelledby="progress-title" className="p-6">
          <h2 id="progress-title" className="text-lg font-semibold">Ta progression</h2>
          <p className="mt-4 font-display text-4xl font-semibold">{overall} %</p>
          <div className="mt-3"><Progress value={overall} label="Progression sur tous tes cours" /></div>
          <p className="mt-2 text-sm text-muted-foreground">{lessonsDone} leçons terminées sur {lessonsTotal}</p>
        </Card>

        <dl className="grid grid-cols-3 gap-4">
          <StatCard label="En cours" value={String(active.length)} icon={BookOpen} color="#7AA2FF" />
          <StatCard label="Leçons" value={String(lessonsDone)} icon={CheckCircle2} color="#5FCF9A" />
          <StatCard label="Terminés" value={String(enrollments.length - active.length)} icon={Award} color="#E6C38A" />
        </dl>
      </div>

      {enrollments.length > 0 && (
        <section aria-labelledby="mine-title" className="mt-12">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id="mine-title" className="text-2xl font-semibold">Mes cours</h2>
            <Button asChild variant="ghost" size="sm"><Link to="/learner/enrollments">Tout voir</Link></Button>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.slice(0, 3).map((enrollment) => (
              <EnrolledCourseCard key={enrollment.id} enrollment={enrollment} />
            ))}
          </ul>
        </section>
      )}

      {suggestions.length > 0 && (
        <section aria-labelledby="next-title" className="mt-12">
          <h2 id="next-title" className="mb-5 text-2xl font-semibold">À découvrir</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
