import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMyEnrollments } from '@/api/enrollments'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { EnrolledCourseCard } from '@/components/course/EnrolledCourseCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'

function CourseSection({ id, title, badge, enrollments }) {
  return (
    <section aria-labelledby={id} className="mt-12 first:mt-0">
      <h2 id={id} className="mb-4 flex items-center gap-2.5 text-xl font-semibold">{title} {badge}</h2>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {enrollments.map((enrollment) => (
          <EnrolledCourseCard key={enrollment.id} enrollment={enrollment} />
        ))}
      </ul>
    </section>
  )
}

export function EnrollmentsPage() {
  const { data, loading, error, reload } = useApi(() => getMyEnrollments(), [])
  const enrollments = data ?? []
  const active = enrollments.filter((enrollment) => enrollment.status !== 'completed')
  const done = enrollments.filter((enrollment) => enrollment.status === 'completed')

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Mes cours</h1>
          <p className="mt-2 text-muted-foreground">Les cours que tu suis et ceux que tu as terminés.</p>
        </div>
        <Button asChild><Link to="/catalog"><Compass />Trouver un cours</Link></Button>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingState label="Chargement de tes cours…" />}

      {data && enrollments.length === 0 && (
        <Card className="flex flex-col items-center px-6 py-14 text-center">
          <span className="brand grid size-14 place-items-center rounded-2xl"><Compass aria-hidden="true" className="size-6" /></span>
          <h2 className="mt-5 text-lg font-semibold">Tu ne suis encore aucun cours</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">Choisis un cours dans le catalogue et inscris-toi : il apparaîtra ici avec ta progression.</p>
          <Button asChild className="mt-6"><Link to="/catalog">Voir le catalogue</Link></Button>
        </Card>
      )}

      {active.length > 0 && <CourseSection id="active-title" title="En cours" badge={<Badge variant="brand">{active.length}</Badge>} enrollments={active} />}
      {done.length > 0 && <CourseSection id="done-title" title="Terminés" badge={<Badge variant="success">{done.length}</Badge>} enrollments={done} />}
    </>
  )
}
