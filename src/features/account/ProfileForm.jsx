import { UserRound } from 'lucide-react'
import { useState } from 'react'
import { updateProfile } from '@/api/auth'
import { useAuth } from '@/auth/AuthContext'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useApiForm } from '@/hooks/useApiForm'

export function ProfileForm() {
  const { user, updateUser } = useAuth()
  const { saving, formError, errorOf, submit } = useApiForm()
  const [saved, setSaved] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaved(false)
    const form = new FormData(event.currentTarget)
    const result = await submit(() => updateProfile(String(form.get('name') ?? '')))
    if (!result.ok) return
    updateUser(result.data) // l'en-tête affiche aussitôt le nouveau nom
    setSaved(true)
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Informations</CardTitle>
          <CardDescription>Ton nom est visible par tes formateurs.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          {saved && <Alert variant="success"><p>Nom enregistré.</p></Alert>}
          {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
          <FormField id="name" label="Nom complet" icon={UserRound} autoComplete="name" defaultValue={user.name} error={errorOf('name')} />
          <Button type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
