import { useEffect, useRef } from 'react'

/**
 * Appelle `callback` tout de suite, puis toutes les `delayMs` millisecondes, tant que `enabled` est vrai.
 * Sert à rafraîchir la salle d'attente : le back ne prévient pas le navigateur, c'est lui qui redemande.
 */
export function usePolling(callback, delayMs, enabled = true) {
  // La dernière version de callback, sans relancer l'intervalle à chaque rendu
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  })

  useEffect(() => {
    if (!enabled) return undefined
    latest.current()
    const id = setInterval(() => latest.current(), delayMs)
    return () => clearInterval(id)
  }, [delayMs, enabled])
}
