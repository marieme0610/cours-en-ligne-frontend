import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { homeByRole } from '@/lib/user'
import { useAuth } from './AuthContext'

/**
 * Laisse passer seulement un utilisateur connecté, avec l'un des rôles demandés.
 * C'est du confort d'affichage : la vraie sécurité reste dans le back (authenticate + authorize).
 */
export function ProtectedRoute({ roles }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    // On retient la page demandée pour y revenir après la connexion
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeByRole[user.role] ?? '/'} replace />
  }
  return <Outlet />
}

// Connexion et inscription n'ont pas de sens si on ARRIVE déjà connecté.
// On décide une seule fois, à l'arrivée (useState) : quand on se connecte sur cette page,
// c'est la page elle-même qui choisit où aller (la page demandée, la vérification de l'email…).
export function GuestRoute() {
  const { user } = useAuth()
  const location = useLocation()
  // signedOut : on arrive ici en cliquant « Se déconnecter » (la déconnexion se termine juste après)
  const [arrivedLoggedIn] = useState(() => user !== null && !location.state?.signedOut)
  if (arrivedLoggedIn && user) return <Navigate to={homeByRole[user.role] ?? '/'} replace />
  return <Outlet />
}
