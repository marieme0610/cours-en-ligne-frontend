import { BookOpen, LayoutGrid, PlusCircle, UserRound, Video } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { UserMenu } from './UserMenu'
import { VerifyEmailBanner } from './VerifyEmailBanner'

/*
 * NavLink (React Router) donne { isActive } à la fonction className :
 * l'onglet de la page en cours est surligné avec le dégradé de la palette.
 */
function pillClass({ isActive }) {
  if (isActive) {
    return 'brand flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap'
  }
  return 'flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'
}

/** Espace formateur : en-tête en verre et onglets en pilules. */
export function TeacherLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass mx-auto flex max-w-6xl flex-col gap-2 rounded-[1.75rem] p-2 lg:h-16 lg:flex-row lg:items-center lg:justify-between lg:rounded-full">
          <div className="flex items-center justify-between gap-3 pl-2 lg:contents">
            <Logo to="/teacher/dashboard" />
            <UserMenu />
          </div>
          <nav aria-label="Sections" className="flex gap-1 overflow-x-auto lg:order-2">
            <NavLink to="/teacher/dashboard" className={pillClass}>
              <LayoutGrid aria-hidden="true" className="size-4" />
              Accueil
            </NavLink>
            <NavLink to="/teacher/courses" end className={pillClass}>
              <BookOpen aria-hidden="true" className="size-4" />
              Mes cours
            </NavLink>
            <NavLink to="/teacher/courses/new" className={pillClass}>
              <PlusCircle aria-hidden="true" className="size-4" />
              Nouveau cours
            </NavLink>
            <NavLink to="/teacher/lives" className={pillClass}>
              <Video aria-hidden="true" className="size-4" />
              Lives
            </NavLink>
            <NavLink to="/profile" className={pillClass}>
              <UserRound aria-hidden="true" className="size-4" />
              Profil
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <VerifyEmailBanner />
        <Outlet />
      </main>
    </div>
  )
}
