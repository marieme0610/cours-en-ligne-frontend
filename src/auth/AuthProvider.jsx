import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMe, logout } from '@/api/auth'
import { clearSession, getRefreshToken, getUser, saveSession, saveUser } from '@/lib/session'
import { AuthContext } from './AuthContext'

/**
 * Garde l'utilisateur connecté dans un état React partagé (Context).
 * Toute l'application se met à jour quand on se connecte ou se déconnecte.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getUser())

  // Le client HTTP annonce la fin de session (refresh impossible, session révoquée) : on oublie l'utilisateur
  useEffect(() => {
    function handleLogout() {
      setUser(null)
    }
    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [])

  const signIn = useCallback((data) => {
    saveSession(data)
    setUser(data.user)
  }, [])

  const updateUser = useCallback((nextUser) => {
    saveUser(nextUser)
    setUser(nextUser)
  }, [])

  // Relit l'utilisateur depuis le back (ex. après la vérification de l'email)
  const reloadUser = useCallback(async () => {
    const me = await getMe()
    updateUser(me)
    return me
  }, [updateUser])

  // Déconnexion volontaire : le back révoque la session, puis on oublie tout
  const signOut = useCallback(async () => {
    const refreshToken = getRefreshToken()
    try {
      if (refreshToken) await logout(refreshToken)
    } catch {
      // Même si le back ne répond pas, on se déconnecte localement
    } finally {
      clearSession()
      setUser(null)
    }
  }, [])

  // Le back a déjà révoqué les sessions (mot de passe ou email changé) : on oublie tout localement
  const endSession = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  // À l'ouverture de l'application, on rafraîchit l'utilisateur rangé (rôle, email vérifié…)
  useEffect(() => {
    if (!getUser()) return
    getMe()
      .then(updateUser)
      .catch(() => {
        // Session invalide : le client HTTP a déjà prévenu avec l'événement auth:logout
      })
  }, [updateUser])

  const value = useMemo(
    () => ({ user, signIn, signOut, updateUser, reloadUser, endSession }),
    [user, signIn, signOut, updateUser, reloadUser, endSession],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
