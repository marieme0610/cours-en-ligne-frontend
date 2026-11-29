import { Laptop, LogOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { listSessions, logoutAll, revokeSession } from '@/api/auth'
import { messageOf } from '@/api/client'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useEndSession } from './useEndSession'

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

// "Mozilla/5.0 (X11; Linux x86_64) … Chrome/131…" → "Chrome sur Linux" (assez précis pour se reconnaître)
function deviceLabel(userAgent) {
  if (!userAgent) return 'Appareil inconnu'
  const browser = ['Edg', 'OPR', 'Firefox', 'Chrome', 'Safari'].find((name) => userAgent.includes(name)) ?? 'Navigateur'
  const system = ['Android', 'iPhone', 'Windows', 'Mac OS', 'Linux'].find((name) => userAgent.includes(name)) ?? 'système inconnu'
  const names = { Edg: 'Edge', OPR: 'Opera', 'Mac OS': 'macOS' }
  return `${names[browser] ?? browser} sur ${names[system] ?? system}`
}

export function SessionsCard() {
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const finish = useEndSession()

  useEffect(() => {
    let ignore = false
    listSessions()
      .then((data) => {
        if (!ignore) setSessions(data)
      })
      .catch((err) => {
        if (!ignore) setError(messageOf(err))
      })
    return () => {
      ignore = true
    }
  }, [])

  async function handleRevoke(sessionId) {
    setBusy(sessionId)
    setError('')
    try {
      await revokeSession(sessionId)
      setSessions((current) => current.filter((session) => session.session_id !== sessionId))
    } catch (err) {
      setError(messageOf(err))
    } finally {
      setBusy('')
    }
  }

  async function handleLogoutAll() {
    setBusy('all')
    setError('')
    try {
      await logoutAll()
      finish('Toutes tes sessions ont été déconnectées. Reconnecte-toi.')
    } catch (err) {
      setError(messageOf(err))
      setBusy('')
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Sessions actives</CardTitle>
          <CardDescription>Les appareils connectés à ton compte.</CardDescription>
        </div>
        <Button variant="destructive" size="sm" onClick={handleLogoutAll} disabled={busy === 'all' || !sessions}>
          <LogOut aria-hidden="true" />
          Tout déconnecter
        </Button>
      </CardHeader>
      <CardContent>
        {error && <Alert variant="destructive" className="mb-4"><p>{error}</p></Alert>}
        {!sessions && !error && <p className="text-sm text-muted-foreground">Chargement…</p>}
        {sessions && (
          <ul className="space-y-3">
            {sessions.map((session) => (
              <li key={session.session_id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-secondary px-4 py-3">
                <Laptop aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {deviceLabel(session.user_agent)}
                    {session.is_current && <Badge variant="success" className="ml-2">Cet appareil</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Dernière activité : {dateFormatter.format(new Date(session.last_used_at))}
                    {session.ip_address && ` · ${session.ip_address}`}
                  </p>
                </div>
                {!session.is_current && (
                  <Button variant="ghost" size="sm" onClick={() => handleRevoke(session.session_id)} disabled={busy === session.session_id}>
                    Déconnecter
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
