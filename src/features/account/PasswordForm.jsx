import { Lock } from 'lucide-react'
import { useState } from 'react'
import { changePassword } from '@/api/auth'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useApiForm } from '@/hooks/useApiForm'
import { PasswordRules } from './PasswordRules'
import { useEndSession } from './useEndSession'

export function PasswordForm() {
  const { saving, formError, errorOf, submit } = useApiForm()
  const finish = useEndSession()
  const [password, setPassword] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() =>
      changePassword({
        current_password: String(form.get('current_password') ?? ''),
        password,
        password_confirmation: String(form.get('new_password_confirmation') ?? ''),
      }),
    )
    if (result.ok) finish(result.data.message)
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Mot de passe</CardTitle>
          <CardDescription>Le changer déconnectera toutes tes sessions, y compris celle-ci.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
          <FormField id="current_password" label="Mot de passe actuel" icon={Lock} type="password" autoComplete="current-password" error={errorOf('current_password')} />
          <FormField
            id="new_password"
            label="Nouveau mot de passe"
            icon={Lock}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errorOf('password')}
          />
          <PasswordRules value={password} />
          <FormField id="new_password_confirmation" label="Confirmer le nouveau mot de passe" icon={Lock} type="password" autoComplete="new-password" error={errorOf('password_confirmation')} />
          <Button type="submit" variant="glass" disabled={saving}>{saving ? 'Enregistrement…' : 'Changer le mot de passe'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
