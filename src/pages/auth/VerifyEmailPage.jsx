import { CircleAlert, MailCheck, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { resendVerification, verifyEmail } from '@/api/auth'
import { messageOf } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DevLink } from '@/features/account/DevLink'
import { homeByRole } from '@/lib/user'

// Couleurs tirées des variables du thème (--primary…) : la page suit le thème du projet
const iconTones = {
  primary: 'bg-primary text-primary-foreground',
  muted: 'glass text-muted-foreground',
}

function Icon({ icon: IconComponent, tone = 'primary' }) {
  return (
    <span className={`${iconTones[tone]} mx-auto grid size-16 place-items-center rounded-2xl`}>
      <IconComponent aria-hidden="true" className="size-8" />
    </span>
  )
}

// 1. Le lien de l'email (/verify-email?token=…) : on envoie le jeton au back
function VerifyToken({ token }) {
  const { user, reloadUser } = useAuth()
  const [status, setStatus] = useState('pending') // pending | done | failed
  const [message, setMessage] = useState('')
  // Le jeton ne sert qu'une fois. En développement, StrictMode lance les effets deux fois :
  // la ref (conservée entre les deux) empêche d'envoyer le jeton une seconde fois.
  const sent = useRef(false)

  useEffect(() => {
    if (sent.current) return
    sent.current = true
    verifyEmail(token)
      .then(async (data) => {
        setMessage(data.message)
        setStatus('done')
        // Connecté sur ce navigateur : on relit l'utilisateur, qui est maintenant vérifié
        if (user) await reloadUser().catch(() => {})
      })
      .catch((error) => {
        setMessage(messageOf(error))
        setStatus('failed')
      })
  }, [token, user, reloadUser])

  if (status === 'pending') {
    return <p className="text-center text-muted-foreground" role="status">Vérification de ton adresse…</p>
  }

  return (
    <div className="text-center">
      <Icon icon={status === 'done' ? ShieldCheck : CircleAlert} tone={status === 'done' ? 'primary' : 'muted'} />
      <h1 className="mt-6 text-3xl font-semibold">{status === 'done' ? 'Adresse vérifiée' : 'Lien non valide'}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
      <div className="mt-7 flex justify-center">
        {user ? (
          <Button asChild><Link to={status === 'done' ? homeByRole[user.role] : '/verify-email'}>{status === 'done' ? 'Aller à mon espace' : 'Recevoir un nouveau lien'}</Link></Button>
        ) : (
          <Button asChild><Link to="/login">Se connecter</Link></Button>
        )}
      </div>
    </div>
  )
}

// 2. Sans jeton : « vérifie ta boîte mail », avec le renvoi du lien
function CheckInbox() {
  const { user } = useAuth()
  const location = useLocation()
  const [debugToken, setDebugToken] = useState(location.state?.debugToken)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState(null) // { variant, text }

  async function handleResend() {
    setSending(true)
    setFeedback(null)
    try {
      const data = await resendVerification()
      setFeedback({ variant: 'success', text: data.message })
      if (data.debug?.verification_token) setDebugToken(data.debug.verification_token)
    } catch (error) {
      setFeedback({ variant: 'destructive', text: messageOf(error) })
    } finally {
      setSending(false)
    }
  }

  if (user?.email_verified) {
    return (
      <div className="text-center">
        <Icon icon={ShieldCheck} />
        <h1 className="mt-6 text-3xl font-semibold">Adresse déjà vérifiée</h1>
        <Button asChild className="mt-7"><Link to={homeByRole[user.role]}>Aller à mon espace</Link></Button>
      </div>
    )
  }

  return (
    <div className="text-center">
      <Icon icon={MailCheck} />
      <h1 className="mt-6 text-3xl font-semibold">Vérifie ta boîte mail</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Nous avons envoyé un lien de confirmation
        {user && <> à <span className="font-semibold text-foreground">{user.email}</span></>}. Il reste valable 24 heures.
      </p>
      {feedback && <Alert variant={feedback.variant} className="mt-6 text-left"><p>{feedback.text}</p></Alert>}
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        {user ? (
          <>
            <Button onClick={handleResend} disabled={sending}>{sending ? 'Envoi…' : 'Renvoyer le lien'}</Button>
            <Button asChild variant="glass"><Link to={homeByRole[user.role]}>Aller à mon espace</Link></Button>
          </>
        ) : (
          <Button asChild><Link to="/login" state={{ from: '/verify-email' }}>Se connecter pour renvoyer le lien</Link></Button>
        )}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Pense à regarder dans tes courriers indésirables.</p>
      <DevLink to={debugToken && `/verify-email?token=${encodeURIComponent(debugToken)}`}>Vérifier mon adresse</DevLink>
    </div>
  )
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  // key : si le jeton change dans l'adresse, on repart d'un composant neuf
  return token ? <VerifyToken key={token} token={token} /> : <CheckInbox />
}
