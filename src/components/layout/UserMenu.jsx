import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { ThemeToggle } from '@/components/brand/ThemeToggle'
import { Avatar } from '@/components/ui/avatar'
import { initialsOf, roleLabels } from '@/lib/user'

// La couleur de la pastille dépend du rôle ; le formateur prend le dégradé de la palette
const avatarColors = {
  learner: '',
  teacher: 'from-[var(--grad-from)] to-[var(--grad-to)] text-[var(--on-grad)]',
  admin: 'from-[#A99BFF] to-[#5D4FC0]',
}

/** Le bloc de droite des espaces connectés : thème, utilisateur connecté et déconnexion. */
export function UserMenu() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  // On quitte d'abord la page protégée, puis on se déconnecte : sinon la page protégée
  // renverrait vers /login en retenant son adresse, et la prochaine connexion y reviendrait
  async function handleSignOut() {
    navigate('/login', { replace: true, state: { signedOut: true, notice: 'Tu es déconnecté(e). À bientôt !' } })
    await signOut()
  }

  if (!user) return null

  return (
    <div className="flex items-center gap-2 lg:order-3">
      <ThemeToggle />
      <span className="hidden text-right leading-tight sm:block">
        <span className="block text-sm font-semibold">{user.name}</span>
        <span className="block text-xs text-muted-foreground">{roleLabels[user.role]}</span>
      </span>
      <Avatar initials={initialsOf(user.name)} className={avatarColors[user.role]} />
      <button
        type="button"
        onClick={handleSignOut}
        aria-label="Se déconnecter"
        title="Se déconnecter"
        className="glass grid size-10 place-items-center rounded-full hover:text-destructive"
      >
        <LogOut aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
