import { Lock, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '@/api/auth'
import { useAuth } from '@/auth/AuthContext'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useApiForm } from '@/hooks/useApiForm'
import { homeByRole } from '@/lib/user'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const { saving, formError, errorOf, submit } = useApiForm()

  // Un message laissé par la page précédente (mot de passe réinitialisé, session terminée…)
  const notice = location.state?.notice

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() => login(String(form.get('email') ?? ''), String(form.get('password') ?? '')))
    if (!result.ok) return

    signIn(result.data)
    // La page demandée avant la connexion, sinon l'accueil de son rôle
    navigate(location.state?.from ?? homeByRole[result.data.user.role] ?? '/', { replace: true })
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Connexion</h1>
      <p className="mt-2 text-sm text-muted-foreground">Reprends tes cours là où tu les as laissés.</p>

      <form className="mt-7 space-y-4" noValidate onSubmit={handleSubmit}>
        {notice && <Alert variant="success"><p>{notice}</p></Alert>}
        {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}

        <FormField id="email" label="Adresse email" icon={Mail} type="email" autoComplete="email" placeholder="awa.diop@example.sn" error={errorOf('email')} />
        <FormField id="password" label="Mot de passe" icon={Lock} type="password" autoComplete="current-password" placeholder="••••••••" error={errorOf('password')} />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-accent-foreground hover:underline">Mot de passe oublié&nbsp;?</Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Pas encore de compte&nbsp;? <Link to="/register" className="font-semibold text-accent-foreground hover:underline">Inscription</Link>
      </p>
    </>
  )
}
