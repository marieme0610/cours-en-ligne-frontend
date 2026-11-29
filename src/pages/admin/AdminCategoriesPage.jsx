import { ArrowUpRight, FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createCategory, listCategories } from '@/api/categories'
import { listCourses } from '@/api/courses'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useApi } from '@/hooks/useApi'
import { useApiForm } from '@/hooks/useApiForm'
import { categoryStyle, plural } from '@/lib/course'

export function AdminCategoriesPage() {
  const categories = useApi(() => listCategories(), [])
  // Un administrateur voit tous les cours : on compte les cours de chaque catégorie
  const courses = useApi(() => listCourses({ per_page: 100 }), [])
  const { saving, formError, errorOf, submit } = useApiForm()
  const [created, setCreated] = useState('')

  const countByCategory = (courses.data?.data ?? []).reduce((counts, course) => {
    if (course.category_id) counts[course.category_id] = (counts[course.category_id] ?? 0) + 1
    return counts
  }, {})

  async function handleSubmit(event) {
    event.preventDefault()
    setCreated('')
    const formElement = event.currentTarget
    const name = String(new FormData(formElement).get('name') ?? '').trim()
    const result = await submit(() => createCategory(name))
    if (!result.ok) return
    formElement.reset()
    setCreated(result.data.name)
    categories.setData((current) => [...(current ?? []), result.data])
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold sm:text-4xl">Catégories</h1>
        <p className="mt-2 text-muted-foreground">Le slug est généré automatiquement à partir du nom.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div>
          {categories.error && <ErrorState error={categories.error} onRetry={categories.reload} />}
          {categories.loading && !categories.data && <LoadingState label="Chargement des catégories…" />}
          {categories.data?.length === 0 && <p className="text-muted-foreground">Aucune catégorie pour l’instant.</p>}
          <ul className="grid gap-4 sm:grid-cols-2">
            {(categories.data ?? []).map((category) => {
              const { color } = categoryStyle(category)
              const count = countByCategory[category.id] ?? 0
              return (
                <Card as="li" key={category.id} className="float-hover group relative overflow-hidden p-6">
                  <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full opacity-40 blur-3xl" style={{ backgroundColor: color }} />
                  <div className="relative flex items-start justify-between">
                    <span className="font-display text-5xl font-semibold" style={{ color }}>{courses.data ? count : '…'}</span>
                    <ArrowUpRight aria-hidden="true" className="size-5 text-muted-foreground" />
                  </div>
                  <p className="relative mt-6 font-display text-lg font-semibold">
                    <Link to={`/catalog?category_id=${category.id}`} className="after:absolute after:inset-0">{category.name}</Link>
                  </p>
                  <p className="relative text-sm text-muted-foreground">/{category.slug} · {plural(count, 'cours', 'cours')}</p>
                </Card>
              )
            })}
          </ul>
        </div>

        <Card className="lg:self-start">
          <CardHeader><CardTitle>Nouvelle catégorie</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-5" noValidate onSubmit={handleSubmit}>
              {created && <Alert variant="success"><p>Catégorie « {created} » ajoutée.</p></Alert>}
              {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="category-name">Nom</Label>
                <Input id="category-name" name="name" placeholder="Marketing digital" aria-invalid={Boolean(errorOf('name'))} aria-describedby={errorOf('name') ? 'category-name-error' : undefined} />
                {errorOf('name') && <p id="category-name-error" className="text-xs font-semibold text-destructive">{errorOf('name')}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={saving}><FolderPlus />{saving ? 'Ajout…' : 'Ajouter'}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
