import { LayoutGrid, LogOut, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { listCategories } from '@/api/categories'
import { useAuth } from '@/auth/AuthContext'
import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/brand/ThemeToggle'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { homeByRole } from '@/lib/user'

/*
 * NavLink (React Router) donne { isActive } à la fonction className :
 * c'est lui qui sait sur quelle page on est, pour surligner le bon lien.
 */
function navClass({ isActive }) {
  if (isActive) {
    return 'rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground'
  }
  return 'rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground'
}

export function PublicLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  // Les catégories du pied de page viennent de la base
  const categories = useApi(() => listCategories(), [])

  async function handleSignOut() {
    await signOut()
    navigate('/', { replace: true })
  }

  // Connecté : un accès à son espace et la déconnexion ; sinon : connexion et inscription
  const accountActions = (className) =>
    user ? (
      <>
        <Button asChild variant="ghost" className={className}>
          <Link to={homeByRole[user.role] ?? '/'}><LayoutGrid aria-hidden="true" />Mon espace</Link>
        </Button>
        <Button variant="glass" className={className} onClick={handleSignOut}>
          <LogOut aria-hidden="true" />Déconnexion
        </Button>
      </>
    ) : (
      <>
        <Button asChild variant="ghost" className={className}><Link to="/login">Connexion</Link></Button>
        <Button asChild className={className}><Link to="/register">Inscription</Link></Button>
      </>
    )

  return (
    <div className="flex min-h-screen flex-col">
      {/* En-tête flottant en verre */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-full pr-2 pl-4 sm:pl-5">
          <Logo />
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
            <NavLink to="/catalog" className={navClass}>Catalogue</NavLink>
            <NavLink to="/register?role=teacher" className={navClass}>Enseigner</NavLink>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {accountActions('hidden md:inline-flex')}

            {/* Menu mobile : <details> s'ouvre et se ferme sans useState */}
            <details className="group md:hidden">
              <summary aria-label="Ouvrir le menu" className="glass grid size-10 place-items-center rounded-full">
                <Menu className="size-4 group-open:hidden" aria-hidden="true" />
                <X className="hidden size-4 group-open:block" aria-hidden="true" />
              </summary>
              <div className="glass absolute inset-x-3 top-[4.75rem] rounded-3xl bg-popover p-4">
                <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
                  <NavLink to="/catalog" className={navClass}>Catalogue</NavLink>
                  <NavLink to="/register?role=teacher" className={navClass}>Enseigner</NavLink>
                </nav>
                <div className="mt-4 grid grid-cols-2 gap-2">{accountActions('')}</div>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="mt-20 px-3 pb-3 sm:px-6">
        <div className="glass mx-auto max-w-7xl rounded-[2rem] p-8 sm:p-10">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">Des cours courts et concrets, en français, pour apprendre un métier du numérique.</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold">Domaines</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {(categories.data ?? []).map((category) => (
                  <li key={category.id}><Link to={`/catalog?category_id=${category.id}`} className="hover:text-foreground">{category.name}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-semibold">Plateforme</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link to="/catalog" className="hover:text-foreground">Catalogue</Link></li>
                <li><Link to="/register?role=teacher" className="hover:text-foreground">Enseigner</Link></li>
                <li><Link to="/register" className="hover:text-foreground">Inscription</Link></li>
                <li><Link to="/login" className="hover:text-foreground">Connexion</Link></li>
              </ul>
            </div>
          </div>
          <p className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">© 2026 Alygne Sénégal · Tous droits réservés</p>
        </div>
      </footer>
    </div>
  )
}
