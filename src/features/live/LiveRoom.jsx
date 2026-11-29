import '@livekit/components-styles'
import {
  ControlBar,
  GridLayout,
  LiveKitRoom,
  ParticipantTile,
  RoomAudioRenderer,
  useLocalParticipantPermissions,
  useTracks,
} from '@livekit/components-react'
import { Track } from 'livekit-client'
import { canShareScreen } from './livePermissions'


// Les vignettes : une par caméra, plus une par écran partagé
function Stage() {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false },
  )
  return (
    <GridLayout tracks={tracks} style={{ height: 'calc(100% - var(--lk-control-bar-height))' }}>
      <ParticipantTile />
    </GridLayout>
  )
}

// Le bouton « partager l'écran » n'apparaît que si LiveKit l'autorise.
// Quand le formateur accepte une demande, la permission change en direct et le bouton s'affiche.
function Controls() {
  const permissions = useLocalParticipantPermissions()
  return <ControlBar controls={{ screenShare: canShareScreen(permissions), chat: false, settings: false }} />
}

/**
 * La salle vidéo. Le navigateur se connecte directement au serveur LiveKit avec le jeton
 * délivré par notre back : la vidéo ne passe jamais par Node.
 * `children` est affiché dans la salle (il peut donc lire l'état LiveKit avec les hooks).
 */
export function LiveRoom({ url, token, publishOnJoin = false, onLeave, onError, children }) {
  return (
    <LiveKitRoom
      serverUrl={url}
      token={token}
      connect
      video={publishOnJoin}
      audio={publishOnJoin}
      onDisconnected={onLeave}
      onError={onError}
      data-lk-theme="default"
      className="relative h-full overflow-hidden rounded-2xl"
    >
      {children}
      <Stage />
      <RoomAudioRenderer />
      <Controls />
    </LiveKitRoom>
  )
}
