import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getCourse, updateCourse } from '@/api/courses'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { CourseForm } from '@/features/teacher/CourseForm'
import { useApi } from '@/hooks/useApi'

export function CourseEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: course, error, reload } = useApi(() => getCourse(id), [id])

  async function handleSubmit(values) {
    await updateCourse(id, values)
    navigate(`/teacher/courses/${id}/builder`)
  }

  return (
    <>
      <div className="mb-8">
        <Link to={`/teacher/courses/${id}/builder`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />Retour au cours
        </Link>
        <h1 className="text-3xl font-semibold sm:text-4xl">Modifier le cours</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Le titre, la description, le niveau, la catégorie et l’image.</p>
      </div>
      {error && <ErrorState error={error} onRetry={reload} />}
      {!course && !error && <LoadingState label="Chargement du cours…" />}
      {/* key : le formulaire démarre avec les valeurs du cours une fois chargé */}
      {course && <CourseForm key={course.id} initial={course} submitLabel="Enregistrer" savingLabel="Enregistrement…" onSubmit={handleSubmit} cancelTo={`/teacher/courses/${id}/builder`} />}
    </>
  )
}
