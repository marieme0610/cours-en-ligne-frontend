import { Lock, Mail } from 'lucide-react'
import { changeEmail } from '@/api/auth'
import { useAuth } from '@/auth/AuthContext'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useApiForm } from '@/hooks/useApiForm'
import { useEndSession } from './useEndSession'

export function EmailForm() {
  const { user } = useAuth()
  const { saving, formError, errorOf, submit } = useApiForm()
  const finish = useEndSession()

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() =>
      changeEmail({ email: String(form.get('new_email') ?? ''), current_password: String(form.get('email_password') ?? '') }),
    )
    if (result.ok) finish(result.data.message)
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Adresse email</CardTitle>
          <CardDescription>Actuellement : {user.email}. La nouvelle adresse devra être vérifiée.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
          <FormField id="new_email" label="Nouvelle adresse" icon={Mail} type="email" autoComplete="email" error={errorOf('email')} />
          <FormField id="email_password" label="Mot de passe actuel" icon={Lock} type="password" autoComplete="current-password" error={errorOf('current_password')} />
          <Button type="submit" variant="glass" disabled={saving}>{saving ? 'Enregistrement…' : 'Changer d’adresse'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
