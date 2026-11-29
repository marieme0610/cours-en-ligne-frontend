import { Lock, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { deactivateAccount } from '@/api/auth'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useApiForm } from '@/hooks/useApiForm'
import { useEndSession } from './useEndSession'

// Le back exige ce mot exact (z.literal('DESACTIVER')) : une confirmation qu'on ne fait pas par erreur
const CONFIRMATION_WORD = 'DESACTIVER'

export function DeactivateCard() {
  const { saving, formError, errorOf, submit } = useApiForm()
  const finish = useEndSession()
  const [confirmation, setConfirmation] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() => deactivateAccount(String(form.get('deactivate_password') ?? '')))
    if (result.ok) finish('Ton compte a été désactivé.')
  }

  return (
    <Card className="border border-destructive/30">
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <TriangleAlert aria-hidden="true" className="size-5" />
            Désactiver mon compte
          </CardTitle>
          <CardDescription>Tu ne pourras plus te connecter. Un administrateur pourra le réactiver.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
          <FormField id="deactivate_password" label="Mot de passe actuel" icon={Lock} type="password" autoComplete="current-password" error={errorOf('current_password')} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="deactivate_confirmation">Écris {CONFIRMATION_WORD} pour confirmer</Label>
            <Input id="deactivate_confirmation" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" />
          </div>
          <Button type="submit" variant="destructive" disabled={saving || confirmation !== CONFIRMATION_WORD}>
            {saving ? 'Désactivation…' : 'Désactiver définitivement'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
