import { BookOpen, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CourseArt } from '@/components/brand/CourseArt'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { categoryStyle, formatDuration, plural, statusLabels } from '@/lib/course'
import { initialsOf } from '@/lib/user'
import { LevelLabel } from './LevelLabel'

/** La carte d'un cours du catalogue. `course` vient tel quel de GET /api/courses. */
export function CourseCard({ course }) {
  const style = categoryStyle(course.category)

  return (
    <Card as="article" className="float-hover group relative flex flex-col overflow-hidden p-2">
      <div className="relative overflow-hidden rounded-[1.4rem]">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt="" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <CourseArt color={style.color} className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-105" />
        )}
        {course.category && (
          <span className="glass absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${style.dot}`} />
            {course.category.name}
          </span>
        )}
        {/* Un formateur voit aussi ses brouillons dans le catalogue */}
        {course.status !== 'published' && (
          <Badge variant="warning" className="absolute top-3 right-3">{statusLabels[course.status]}</Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3.5 pt-4 pb-3">
        <LevelLabel level={course.level} className={style.text} />
        <h3 className="mt-2 font-display text-[1.05rem] leading-snug font-semibold">
          {/* after:absolute after:inset-0 : toute la carte devient cliquable, avec un seul lien */}
          <Link to={`/courses/${course.id}`} className="after:absolute after:inset-0">{course.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.description || 'Pas encore de description.'}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
          <span className="flex min-w-0 items-center gap-2 font-medium">
            <Avatar initials={initialsOf(course.teacher?.name ?? '?')} size="xs" />
            <span className="truncate">{course.teacher?.name ?? 'Formateur'}</span>
          </span>
          <span className="flex shrink-0 items-center gap-3 text-muted-foreground">
            <span className="flex items-center gap-1"><BookOpen aria-hidden="true" className="size-3.5" />{plural(course.lessons_count ?? 0, 'leçon')}</span>
            {course.duration_minutes > 0 && (
              <span className="flex items-center gap-1"><Clock aria-hidden="true" className="size-3.5" />{formatDuration(course.duration_minutes)}</span>
            )}
          </span>
        </div>
      </div>
    </Card>
  )
}
