import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CourseArt } from '@/components/brand/CourseArt'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { categoryStyle, formatDate } from '@/lib/course'
import { LevelLabel } from './LevelLabel'

/** Un cours suivi, avec sa progression. `enrollment` vient de GET /api/enrollments/me. */
export function EnrolledCourseCard({ enrollment }) {
  const { course, progress } = enrollment
  const style = categoryStyle(course.category)
  const finished = enrollment.status === 'completed'
  // Le lien mène à la prochaine leçon à faire, sinon à la page du cours
  const next = enrollment.next_lessons?.[0]
  const to = next ? `/learner/courses/${course.id}/lessons/${next.id}` : `/courses/${course.id}`

  return (
    <Card as="li" className="float-hover group relative flex flex-col overflow-hidden p-2">
      <CourseArt color={style.color} className="aspect-[16/8] w-full rounded-[1.4rem]" />
      <div className="flex flex-1 flex-col px-3.5 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <LevelLabel level={course.level} className={style.text} />
          {finished && <Badge variant="success"><CheckCircle2 aria-hidden="true" />Terminé</Badge>}
        </div>
        <h3 className="mt-2 font-display text-[1.05rem] leading-snug font-semibold">
          <Link to={to} className="after:absolute after:inset-0">{course.title}</Link>
        </h3>
        <div className="mt-auto pt-5">
          <div className="flex items-center gap-3">
            <Progress value={progress.percent} color={style.color} label={`Progression dans ${course.title}`} />
            <span className="shrink-0 text-sm font-semibold">{progress.percent} %</span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {finished && enrollment.completed_at
              ? `Terminé le ${formatDate(enrollment.completed_at)}`
              : `${progress.completed_lessons} ${progress.completed_lessons > 1 ? 'leçons' : 'leçon'} sur ${progress.total_lessons}`}
          </p>
        </div>
      </div>
    </Card>
  )
}
