import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// L'utilisateur connecté et les actions de session, depuis n'importe quel composant
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth doit être utilisé à l’intérieur de <AuthProvider>.')
  return value
}
