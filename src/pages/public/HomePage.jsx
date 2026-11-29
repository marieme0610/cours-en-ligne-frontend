import { ArrowRight, ArrowUpRight, Search, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { listCategories } from '@/api/categories'
import { listCourses } from '@/api/courses'
import { CourseCard } from '@/components/course/CourseCard'
import { HeroBento } from '@/components/home/HeroBento'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { categoryStyle, plural } from '@/lib/course'
import { cn } from '@/lib/utils'

// Une phrase par grand domaine (la base ne stocke pas de description de catégorie)
const domainDescriptions = {
  '#7AA2FF': 'APIs, frameworks, bases de données et mise en ligne.',
  '#E6C38A': 'Python, analyse de données, graphiques et machine learning.',
  '#E58FB5': 'Interfaces, Figma et recherche utilisateur.',
  '#A99BFF': 'Excel, tableaux de bord et gestion d’activité.',
}

export function HomePage() {
  const navigate = useNavigate()
  const categories = useApi(() => listCategories(), [])
  // Les cours publiés (du plus récent au plus ancien) : les nouveautés et le nombre de cours par catégorie
  const courses = useApi(() => listCourses({ per_page: 100 }), [])

  // Un formateur connecté reçoit aussi ses brouillons : l'accueil ne montre que les cours publiés
  const allCourses = (courses.data?.data ?? []).filter((course) => course.status === 'published')
  const latest = allCourses.slice(0, 3)
  const countByCategory = allCourses.reduce((counts, course) => {
    if (course.category_id) counts[course.category_id] = (counts[course.category_id] ?? 0) + 1
    return counts
  }, {})
  const domains = (categories.data ?? []).slice(0, 4)

  // La recherche ouvre le catalogue avec ?search=… (sans recharger la page)
  function handleSearch(event) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('search') ?? '').trim()
    navigate(value ? `/catalog?search=${encodeURIComponent(value)}` : '/catalog')
  }

  return (
    <div className="px-3 sm:px-6">
      {/* Hero : le texte et la recherche à gauche, la grille de panneaux en verre à droite */}
      <section className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 pt-14 pb-16 lg:grid-cols-[1fr_1.05fr] lg:pt-20">
        <div>
          <Badge variant="accent"><Sparkles aria-hidden="true" />Gratuit pendant la phase pilote</Badge>
          <h1 className="mt-6 text-5xl leading-[1.05] font-semibold sm:text-6xl">
            Apprends un métier du numérique, à ton rythme.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Développement web, data, design, bureautique. Des cours en français, découpés en leçons courtes, avec ta progression enregistrée.
          </p>

          <form role="search" onSubmit={handleSearch} className="glass mt-8 flex max-w-xl items-center gap-2 rounded-full p-1.5 pl-5">
            <Search aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
            <label htmlFor="hero-search" className="sr-only">Rechercher un cours</label>
            <input id="hero-search" name="search" type="search" placeholder="Node.js, Excel, Figma…" className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted-foreground/70" />
            <Button type="submit">Rechercher</Button>
          </form>

          <div className="mt-5 flex flex-wrap gap-2">
            {(categories.data ?? []).map((category) => (
              <Link key={category.id} to={`/catalog?category_id=${category.id}`} className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium hover:border-primary/40">
                <span aria-hidden="true" className={`size-2 rounded-full ${categoryStyle(category).dot}`} />
                {category.name}
                {courses.data && <span className="text-muted-foreground">{countByCategory[category.id] ?? 0}</span>}
              </Link>
            ))}
          </div>
        </div>
        <HeroBento />
      </section>

      {domains.length > 0 && (
        <section aria-labelledby="domains-title" className="mx-auto max-w-7xl py-12">
          <h2 id="domains-title" className="text-3xl font-semibold sm:text-4xl">{domains.length === 4 ? 'Quatre domaines' : 'Nos domaines'}</h2>
          {/* Grille bento : le premier bloc prend deux lignes, le dernier deux colonnes */}
          <div className="mt-8 grid gap-4 md:grid-cols-3 md:grid-rows-2">
            {domains.map((category, index) => {
              const { color } = categoryStyle(category)
              const big = index === 0
              const wide = index === 3
              return (
                <Card
                  key={category.id}
                  as={Link}
                  to={`/catalog?category_id=${category.id}`}
                  className={cn('float-hover group relative flex min-h-44 flex-col justify-between overflow-hidden p-6', big && 'md:row-span-2 md:min-h-full', wide && 'md:col-span-2')}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full opacity-40 blur-3xl transition-opacity group-hover:opacity-70" style={{ backgroundColor: color }} />
                  <div className="relative flex items-start justify-between">
                    <span className={cn('font-display font-semibold', big ? 'text-7xl' : 'text-4xl')} style={{ color }}>{countByCategory[category.id] ?? 0}</span>
                    <ArrowUpRight aria-hidden="true" className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div className="relative">
                    <h3 className={cn('font-semibold', big ? 'text-2xl' : 'text-lg')}>{category.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{domainDescriptions[color] ?? plural(countByCategory[category.id] ?? 0, 'cours', 'cours')}</p>
                  </div>
                </Card>
              )
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="latest-title" className="mx-auto max-w-7xl py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="latest-title" className="text-3xl font-semibold sm:text-4xl">Nouveaux cours</h2>
          <Button asChild variant="glass"><Link to="/catalog">Tout le catalogue<ArrowRight /></Link></Button>
        </div>
        {courses.data && latest.length === 0 && <p className="mt-8 text-muted-foreground">Les premiers cours arrivent bientôt.</p>}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section aria-labelledby="steps-title" className="mx-auto max-w-7xl py-12">
        <h2 id="steps-title" className="text-3xl font-semibold sm:text-4xl">Comment ça marche</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          <Card as="li" className="p-6">
            <span className="text-brand font-display text-5xl font-semibold">01</span>
            <h3 className="mt-4 text-lg font-semibold">Choisis un cours</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Le sommaire complet est visible avant de t’inscrire.</p>
          </Card>
          <Card as="li" className="p-6">
            <span className="text-brand font-display text-5xl font-semibold">02</span>
            <h3 className="mt-4 text-lg font-semibold">Avance leçon par leçon</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Des leçons de 10 à 30 minutes. Ta progression est enregistrée.</p>
          </Card>
          <Card as="li" className="p-6">
            <span className="text-brand font-display text-5xl font-semibold">03</span>
            <h3 className="mt-4 text-lg font-semibold">Termine le parcours</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Toutes les leçons cochées : le cours passe dans tes cours terminés.</p>
          </Card>
        </ol>
      </section>

      <section className="mx-auto max-w-7xl py-12">
        <Card className="relative overflow-hidden p-8 sm:p-12">
          <span aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-32 size-96 rounded-full bg-primary/30 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-3xl font-semibold sm:text-4xl">Tu as un savoir à partager&nbsp;?</h2>
              <p className="mt-3 max-w-xl text-muted-foreground">Crée ton cours, découpe-le en modules et en leçons, publie-le et suis la progression de tes apprenants.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/register?role=teacher">Devenir formateur</Link></Button>
              <Button asChild size="lg" variant="glass"><Link to="/teacher/dashboard">Voir l’espace formateur</Link></Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  )
}
