import { ArrowLeft, Mail, Search, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { enrollLearner, getCourse, listCourseEnrollments } from '@/api/courses'
import { IconInput } from '@/components/app/IconInput'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApi } from '@/hooks/useApi'
import { useApiForm } from '@/hooks/useApiForm'
import { categoryStyle, formatDate, plural } from '@/lib/course'
import { initialsOf } from '@/lib/user'

export function CourseEnrollmentsPage() {
  const { id } = useParams()
  const course = useApi(() => getCourse(id), [id])
  const enrollments = useApi(() => listCourseEnrollments(id), [id])
  const { saving, formError, errorOf, submit } = useApiForm()
  const [notice, setNotice] = useState('')
  // La recherche filtre la liste déjà chargée : pas besoin d'appeler l'API
  const [query, setQuery] = useState('')

  async function handleEnroll(event) {
    event.preventDefault()
    setNotice('')
    const formElement = event.currentTarget
    const email = String(new FormData(formElement).get('email') ?? '').trim()
    const result = await submit(() => enrollLearner(id, email))
    if (!result.ok) return
    formElement.reset()
    // Inscrire deux fois la même personne ne crée pas de doublon (le back renvoie l'inscription existante)
    setNotice(`${email} est inscrit au cours.`)
    enrollments.reload()
  }

  const color = categoryStyle(course.data?.category).color
  const list = enrollments.data ?? []
  const search = query.trim().toLowerCase()
  const visible = search
    ? list.filter((item) => `${item.learner?.name ?? ''} ${item.learner?.email ?? ''}`.toLowerCase().includes(search))
    : list

  return (
    <>
      <div className="mb-8">
        <Link to={`/teacher/courses/${id}/builder`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />Retour au cours
        </Link>
        <h1 className="text-3xl font-semibold sm:text-4xl">Inscrits</h1>
        <p className="mt-2 text-muted-foreground">{course.data?.title ?? '…'}</p>
      </div>

      <form className="glass relative mb-8 overflow-hidden rounded-3xl p-6" noValidate onSubmit={handleEnroll}>
        <span aria-hidden="true" className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-primary/25 blur-3xl" />
        <h2 className="relative flex items-center gap-2 text-lg font-semibold"><UserPlus aria-hidden="true" className="size-5" />Inscrire un apprenant</h2>
        <p className="relative mt-0.5 text-sm text-muted-foreground">Il doit déjà avoir un compte apprenant actif.</p>
        {notice && <Alert variant="success" className="relative mt-4"><p>{notice}</p></Alert>}
        {formError && <Alert variant="destructive" className="relative mt-4"><p>{formError}</p></Alert>}
        <div className="relative mt-4 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="enroll-email" className="sr-only">Adresse email de l’apprenant</label>
          <div className="flex-1">
            <IconInput icon={Mail} id="enroll-email" name="email" type="email" placeholder="mariama.diallo@example.sn" aria-invalid={Boolean(errorOf('email'))} aria-describedby={errorOf('email') ? 'enroll-email-error' : undefined} />
            {errorOf('email') && <p id="enroll-email-error" className="mt-1.5 text-xs font-semibold text-destructive">{errorOf('email')}</p>}
          </div>
          <Button type="submit" disabled={saving}>{saving ? 'Inscription…' : 'Inscrire'}</Button>
        </div>
      </form>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold">{plural(list.length, 'apprenant')}</p>
        <div className="w-full sm:w-72">
          <label htmlFor="learner-search" className="sr-only">Rechercher un apprenant</label>
          <IconInput icon={Search} id="learner-search" placeholder="Nom ou email" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>

      {enrollments.error && <ErrorState error={enrollments.error} onRetry={enrollments.reload} />}
      {enrollments.loading && !enrollments.data && <LoadingState label="Chargement des inscrits…" />}

      {enrollments.data && (
        <Card className="overflow-x-auto">
          <Table className="min-w-[42rem]">
            <TableHeader>
              <tr>
                <TableHead>Apprenant</TableHead>
                <TableHead>Inscrit le</TableHead>
                <TableHead className="w-60">Progression</TableHead>
                <TableHead>Statut</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {visible.length === 0 && (
                <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">{list.length === 0 ? 'Personne n’est encore inscrit.' : 'Aucun apprenant ne correspond.'}</TableCell></TableRow>
              )}
              {visible.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar initials={initialsOf(item.learner?.name ?? '?')} size="sm" />
                      <div>
                        <p className="font-semibold">{item.learner?.name ?? 'Compte supprimé'}</p>
                        <p className="text-xs text-muted-foreground">{item.learner?.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{formatDate(item.enrolled_at)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={item.progress.percent} color={color} label={`Progression de ${item.learner?.name ?? 'l’apprenant'}`} />
                      <span className="shrink-0 text-xs">{item.progress.percent} %</span>
                    </div>
                  </TableCell>
                  <TableCell>{item.status === 'completed' ? <Badge variant="success">Terminé</Badge> : <Badge>En cours</Badge>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  )
}
