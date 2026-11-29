import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createCourse } from '@/api/courses'
import { CourseForm } from '@/features/teacher/CourseForm'

export function CourseCreatePage() {
  const navigate = useNavigate()

  async function handleSubmit(values) {
    const course = await createCourse(values)
    // Le brouillon existe : on passe directement à l'organisation des modules et des leçons
    navigate(`/teacher/courses/${course.id}/builder`, { replace: true })
  }

  return (
    <>
      <div className="mb-8">
        <Link to="/teacher/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />Mes cours
        </Link>
        <h1 className="text-3xl font-semibold sm:text-4xl">Nouveau cours</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Le cours est créé en brouillon. Tu ajouteras ensuite les modules et les leçons.</p>
      </div>
      <CourseForm submitLabel="Créer le brouillon" savingLabel="Création…" onSubmit={handleSubmit} cancelTo="/teacher/courses" />
    </>
  )
}
