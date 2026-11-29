import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Charge des données depuis l'API et relance le chargement quand `deps` change.
 *   const { data, loading, error, reload, setData } = useApi(() => getCourse(id), [id])
 *
 * - loading est déduit (la réponse correspond-elle à la demande actuelle ?) : pas de setState
 *   synchrone dans l'effet, et pas de « clignotement » entre deux chargements.
 * - Une réponse arrivée trop tard (l'utilisateur a changé de page) est ignorée.
 */
export function useApi(loader, deps) {
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ key: null, data: undefined, error: null })
  const key = `${JSON.stringify(deps)}#${reloadCount}`

  // La dernière version de loader, sans en faire une dépendance de l'effet
  const latestLoader = useRef(loader)
  useEffect(() => {
    latestLoader.current = loader
  })

  useEffect(() => {
    let ignore = false
    latestLoader
      .current()
      .then((data) => {
        if (!ignore) setResult({ key, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult((previous) => ({ key, data: previous.data, error }))
      })
    return () => {
      ignore = true
    }
  }, [key])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])
  // Mise à jour locale après une action (ex. ajouter un module) sans tout recharger
  const setData = useCallback((update) => {
    setResult((previous) => ({
      ...previous,
      data: typeof update === 'function' ? update(previous.data) : update,
    }))
  }, [])

  return { data: result.data, error: result.error, loading: result.key !== key, reload, setData }
}
