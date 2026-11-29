import { ChevronLeft, ChevronRight, Search, SearchX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { listCategories } from '@/api/categories'
import { listCourses } from '@/api/courses'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { CourseCard } from '@/components/course/CourseCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { categoryStyle, levelLabels } from '@/lib/course'
import { cn } from '@/lib/utils'

const PER_PAGE = 9

function FilterLink({ to, active, children }) {
  return (
    <Link
      to={to}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
        active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
      )}
    >
      {children}
    </Link>
  )
}

export function CatalogPage() {
  // Les filtres vivent dans l'adresse : on peut partager ou recharger la page sans les perdre
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('category_id') ?? ''
  const level = searchParams.get('level') ?? ''
  const search = searchParams.get('search') ?? ''
  const page = Number(searchParams.get('page') ?? 1)

  const categories = useApi(() => listCategories(), [])
  const courses = useApi(
    () => listCourses({ category_id: categoryId, level, search, page, per_page: PER_PAGE }),
    [categoryId, level, search, page],
  )

  // L'adresse d'un filtre : on garde les autres, on change celui-ci, on revient à la page 1
  function filterUrl(key, value) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    const text = params.toString()
    return text ? `/catalog?${text}` : '/catalog'
  }

  function pageUrl(number) {
    const params = new URLSearchParams(searchParams)
    params.set('page', String(number))
    return `/catalog?${params.toString()}`
  }

  function handleSearch(event) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('search') ?? '').trim()
    const params = new URLSearchParams(searchParams)
    if (value) params.set('search', value)
    else params.delete('search')
    params.delete('page')
    setSearchParams(params)
  }

  const list = courses.data?.data ?? []
  const meta = courses.data?.meta
  const total = meta?.total ?? 0
  const totalPages = meta?.total_pages ?? 1
  const first = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const last = Math.min(page * PER_PAGE, total)

  return (
    <div className="mx-auto max-w-7xl px-3 pt-12 pb-6 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold sm:text-5xl">Catalogue</h1>
          <p className="mt-2 text-muted-foreground">
            {meta ? `${total} cours ${total > 1 ? 'publiés' : 'publié'}, tous gratuits.` : 'Tous nos cours, gratuits.'}
          </p>
        </div>
        {/* key : quand la recherche change dans l'adresse (« Effacer »), le champ est recréé avec la bonne valeur */}
        <form key={search} role="search" onSubmit={handleSearch} className="glass flex w-full items-center gap-2 rounded-full p-1.5 pl-5 lg:max-w-md">
          <Search aria-hidden="true" className="size-4.5 shrink-0 text-muted-foreground" />
          <label htmlFor="catalog-search" className="sr-only">Rechercher dans le titre</label>
          <input id="catalog-search" name="search" type="search" defaultValue={search} placeholder="Rechercher un cours" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground/70" />
          <Button type="submit" size="sm">Rechercher</Button>
        </form>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[15rem_1fr]">
        <Card as="aside" className="h-fit space-y-6 p-3 lg:sticky lg:top-24">
          <nav aria-label="Filtrer par catégorie">
            <h2 className="mb-1 px-3 pt-2 text-xs font-semibold text-muted-foreground">Catégorie</h2>
            <FilterLink to={filterUrl('category_id', '')} active={!categoryId}>Toutes</FilterLink>
            {(categories.data ?? []).map((category) => (
              <FilterLink key={category.id} to={filterUrl('category_id', category.id)} active={categoryId === category.id}>
                <span aria-hidden="true" className={`size-2 rounded-full ${categoryStyle(category).dot}`} />
                {category.name}
              </FilterLink>
            ))}
          </nav>
          <nav aria-label="Filtrer par niveau">
            <h2 className="mb-1 px-3 text-xs font-semibold text-muted-foreground">Niveau</h2>
            <FilterLink to={filterUrl('level', '')} active={!level}>Tous</FilterLink>
            {Object.entries(levelLabels).map(([value, label]) => (
              <FilterLink key={value} to={filterUrl('level', value)} active={level === value}>{label}</FilterLink>
            ))}
          </nav>
        </Card>

        <div>
          {search && (
            <p className="mb-5 text-sm text-muted-foreground">
              Résultats pour « <span className="font-semibold text-foreground">{search}</span> » ·{' '}
              <Link to={filterUrl('search', '')} className="font-semibold text-accent-foreground hover:underline">Effacer la recherche</Link>
            </p>
          )}

          {courses.error && <ErrorState error={courses.error} onRetry={courses.reload} />}
          {courses.loading && !courses.data && <LoadingState label="Chargement des cours…" />}

          {!courses.error && courses.data && list.length === 0 && (
            <div className="glass flex flex-col items-center rounded-3xl px-6 py-14 text-center">
              <span className="brand grid size-14 place-items-center rounded-2xl"><SearchX aria-hidden="true" className="size-6" /></span>
              <h3 className="mt-5 text-lg font-semibold">{search ? `Aucun cours pour « ${search} »` : 'Aucun cours avec ces filtres'}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Essaie un mot plus général, ou retire les filtres de catégorie et de niveau.</p>
              <Button asChild variant="glass" className="mt-6"><Link to="/catalog">Effacer les filtres</Link></Button>
            </div>
          )}

          {list.length > 0 && (
            <div className={cn('grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3', courses.loading && 'opacity-60')}>
              {list.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}

          {total > 0 && (
            <nav aria-label="Pagination" className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-muted-foreground">{first}–{last} sur <span className="font-semibold text-foreground">{total}</span></p>
              {totalPages > 1 && (
                <div className="glass flex items-center gap-1 rounded-full p-1">
                  {page > 1 ? (
                    <Link to={pageUrl(page - 1)} aria-label="Page précédente" className="grid size-9 place-items-center rounded-full hover:bg-secondary"><ChevronLeft className="size-4" /></Link>
                  ) : (
                    <span aria-disabled="true" className="grid size-9 place-items-center rounded-full opacity-30"><ChevronLeft className="size-4" /></span>
                  )}
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                    <Link
                      key={number}
                      to={pageUrl(number)}
                      aria-current={number === page ? 'page' : undefined}
                      className={cn('grid size-9 place-items-center rounded-full text-sm font-semibold', number === page ? 'brand' : 'hover:bg-secondary')}
                    >
                      {number}
                    </Link>
                  ))}
                  {page < totalPages ? (
                    <Link to={pageUrl(page + 1)} aria-label="Page suivante" className="grid size-9 place-items-center rounded-full hover:bg-secondary"><ChevronRight className="size-4" /></Link>
                  ) : (
                    <span aria-disabled="true" className="grid size-9 place-items-center rounded-full opacity-30"><ChevronRight className="size-4" /></span>
                  )}
                </div>
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
