import { Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '@/api/auth'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { PasswordRules } from '@/features/account/PasswordRules'
import { useApiForm } from '@/hooks/useApiForm'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  // Le lien de l'email ressemble à /reset-password?token=…
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const { saving, formError, errorOf, submit } = useApiForm()
  const [password, setPassword] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() =>
      resetPassword({ token, password, password_confirmation: String(form.get('password_confirmation') ?? '') }),
    )
    if (result.ok) navigate('/login', { replace: true, state: { notice: result.data.message } })
  }

  if (!token) {
    return (
      <>
        <h1 className="text-3xl font-semibold">Lien incomplet</h1>
        <Alert variant="destructive" className="mt-6"><p>Ce lien de réinitialisation ne contient pas de jeton. Demande un nouveau lien.</p></Alert>
        <Button asChild className="mt-6"><Link to="/forgot-password">Demander un nouveau lien</Link></Button>
      </>
    )
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Nouveau mot de passe</h1>
      <p className="mt-2 text-sm text-muted-foreground">Par sécurité, tes autres sessions seront déconnectées.</p>
      <form className="mt-7 space-y-5" noValidate onSubmit={handleSubmit}>
        {formError && (
          <Alert variant="destructive">
            <p>
              {formError}{' '}
              <Link to="/forgot-password" className="font-semibold underline">Demander un nouveau lien</Link>
            </p>
          </Alert>
        )}
        {errorOf('token') && <Alert variant="destructive"><p>Ce lien n’est pas valide. Demande un nouveau lien.</p></Alert>}
        <FormField
          id="password"
          label="Nouveau mot de passe"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errorOf('password')}
        />
        <PasswordRules value={password} />
        <FormField id="password_confirmation" label="Confirmer le mot de passe" icon={Lock} type="password" autoComplete="new-password" error={errorOf('password_confirmation')} />
        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer le mot de passe'}
        </Button>
      </form>
    </>
  )
}
