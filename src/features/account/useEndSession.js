import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'

/**
 * Après un changement de mot de passe ou d'email, le back révoque toutes les sessions,
 * y compris celle-ci : on oublie la session locale et on renvoie vers la connexion avec un message.
 */
export function useEndSession() {
  const { endSession } = useAuth()
  const navigate = useNavigate()

  return (notice) => {
    endSession()
    navigate('/login', { replace: true, state: { notice } })
  }
}
