// Valeur de la source « partage d'écran » dans le protocole LiveKit (TrackSource.SCREEN_SHARE)
const SCREEN_SHARE_SOURCE = 3

// Le jeton dit quelles sources on peut publier. Liste vide : toutes (cas du formateur).
export function canShareScreen(permissions) {
  if (!permissions?.canPublish) return false
  const sources = permissions.canPublishSources ?? []
  return sources.length === 0 || sources.some((source) => source === SCREEN_SHARE_SOURCE || source === 'SCREEN_SHARE')
}
