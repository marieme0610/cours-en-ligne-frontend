import { BookOpen, CheckCircle2, FileEdit, Plus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { listCourseEnrollments, listCourses } from '@/api/courses'
import { useAuth } from '@/auth/AuthContext'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { StatCard } from '@/components/app/StatCard'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApi } from '@/hooks/useApi'
import { categoryStyle, formatDate, plural, statusLabels, statusVariants } from '@/lib/course'
import { initialsOf } from '@/lib/user'

// Mes cours, et les inscrits de chaque cours publié (les requêtes partent en parallèle)
async function loadDashboard() {
  const { data: courses } = await listCourses({ mine: 'true', per_page: 100 })
  const published = courses.filter((course) => course.status === 'published')
  const enrollmentLists = await Promise.all(published.map((course) => listCourseEnrollments(course.id)))
  const enrollmentsByCourse = Object.fromEntries(published.map((course, index) => [course.id, enrollmentLists[index]]))
  return { courses, enrollmentsByCourse }
}

export function TeacherDashboardPage() {
  const { user } = useAuth()
  const firstName = user?.name.split(' ')[0] ?? ''
  const { data, error, reload } = useApi(loadDashboard, [])

  if (error) return <ErrorState error={error} onRetry={reload} />
  if (!data) return <LoadingState label="Chargement de ton tableau de bord…" />

  const { courses, enrollmentsByCourse } = data
  const allEnrollments = Object.entries(enrollmentsByCourse).flatMap(([courseId, list]) =>
    list.map((enrollment) => ({ ...enrollment, courseTitle: courses.find((course) => course.id === courseId)?.title })),
  )
  const finished = allEnrollments.filter((enrollment) => enrollment.status === 'completed').length
  const finishedRate = allEnrollments.length === 0 ? 0 : Math.round((finished / allEnrollments.length) * 100)
  const latest = [...allEnrollments].sort((a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at)).slice(0, 5)

  function averageProgress(courseId) {
    const list = enrollmentsByCourse[courseId] ?? []
    if (list.length === 0) return 0
    return Math.round(list.reduce((total, enrollment) => total + enrollment.progress.percent, 0) / list.length)
  }

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Bonjour {firstName}</h1>
          <p className="mt-2 text-muted-foreground">L’activité de tes cours.</p>
        </div>
        <Button asChild><Link to="/teacher/courses/new"><Plus />Nouveau cours</Link></Button>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Cours publiés" value={String(courses.filter((course) => course.status === 'published').length)} icon={BookOpen} color="#7AA2FF" />
        <StatCard label="Brouillons" value={String(courses.filter((course) => course.status === 'draft').length)} icon={FileEdit} color="#E6C38A" />
        <StatCard label="Inscriptions" value={String(allEnrollments.length)} icon={Users} color="#E58FB5" />
        <StatCard label="Ont terminé" value={`${finishedRate} %`} icon={CheckCircle2} color="#5FCF9A" />
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card as="section" aria-labelledby="courses-title" className="overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle id="courses-title">Mes cours</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link to="/teacher/courses">Tout voir</Link></Button>
          </CardHeader>
          {courses.length === 0 ? (
            <CardContent>
              <p className="text-sm text-muted-foreground">Tu n’as pas encore de cours.</p>
              <Button asChild className="mt-4"><Link to="/teacher/courses/new"><Plus />Créer un cours</Link></Button>
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[34rem]">
                <TableHeader>
                  <tr>
                    <TableHead>Cours</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="w-44">Avancement moyen</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {courses.slice(0, 6).map((course) => {
                    const average = averageProgress(course.id)
                    const count = enrollmentsByCourse[course.id]?.length ?? 0
                    return (
                      <TableRow key={course.id}>
                        <TableCell>
                          <Link to={`/teacher/courses/${course.id}/builder`} className="font-semibold hover:text-accent-foreground">{course.title}</Link>
                          <p className="text-xs text-muted-foreground">{course.status === 'published' ? plural(count, 'inscrit') : plural(course.lessons_count ?? 0, 'leçon')}</p>
                        </TableCell>
                        <TableCell><Badge variant={statusVariants[course.status]}>{statusLabels[course.status]}</Badge></TableCell>
                        <TableCell>
                          {course.status === 'published' ? (
                            <div className="flex items-center gap-2">
                              <Progress value={average} color={categoryStyle(course.category).color} label={`Avancement moyen dans ${course.title}`} />
                              <span className="shrink-0 text-xs">{average} %</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>

        <Card as="section" aria-labelledby="latest-title">
          <CardHeader>
            <CardTitle id="latest-title">Nouveaux inscrits</CardTitle>
          </CardHeader>
          <CardContent>
            {latest.length === 0 && <p className="text-sm text-muted-foreground">Personne ne s’est encore inscrit à tes cours publiés.</p>}
            <ul className="space-y-4">
              {latest.map((enrollment) => (
                <li key={enrollment.id} className="flex items-center gap-3">
                  <Avatar initials={initialsOf(enrollment.learner?.name ?? '?')} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{enrollment.learner?.name ?? 'Compte supprimé'}</p>
                    <p className="truncate text-xs text-muted-foreground">{enrollment.courseTitle} · {formatDate(enrollment.enrolled_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
