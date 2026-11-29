import { Info, Lock, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { register } from '@/api/auth'
import { useAuth } from '@/auth/AuthContext'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { PasswordRules } from '@/features/account/PasswordRules'
import { useApiForm } from '@/hooks/useApiForm'

export function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { signIn } = useAuth()
  const { saving, formError, errorOf, submit } = useApiForm()
  // Champ contrôlé : on vérifie les règles du mot de passe à chaque frappe
  const [password, setPassword] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() =>
      register({
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        password,
        password_confirmation: String(form.get('password_confirmation') ?? ''),
      }),
    )
    if (!result.ok) return

    // Le back renvoie déjà les jetons : on est connecté, il reste à vérifier l'adresse
    signIn(result.data)
    navigate('/verify-email', {
      replace: true,
      state: { debugToken: result.data.debug?.verification_token },
    })
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Inscription</h1>
      <p className="mt-2 text-sm text-muted-foreground">Un seul compte pour suivre tous les cours.</p>

      {searchParams.get('role') === 'teacher' && (
        <Alert className="mt-6">
          <Info aria-hidden="true" />
          <p>Tu veux enseigner ? Crée d’abord ton compte : un administrateur te donnera ensuite l’accès formateur.</p>
        </Alert>
      )}

      <form className="mt-7 space-y-4" noValidate onSubmit={handleSubmit}>
        {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}

        <FormField id="name" label="Nom complet" icon={UserRound} autoComplete="name" placeholder="Awa Diop" error={errorOf('name')} />
        <FormField id="email" label="Adresse email" icon={Mail} type="email" autoComplete="email" placeholder="awa.diop@example.sn" error={errorOf('email')} />
        <FormField
          id="password"
          label="Mot de passe"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errorOf('password')}
        />
        <PasswordRules value={password} />
        <FormField
          id="password_confirmation"
          label="Confirmer le mot de passe"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errorOf('password_confirmation')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? 'Création…' : 'Créer mon compte'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà inscrit&nbsp;? <Link to="/login" className="font-semibold text-accent-foreground hover:underline">Connexion</Link>
      </p>
    </>
  )
}
