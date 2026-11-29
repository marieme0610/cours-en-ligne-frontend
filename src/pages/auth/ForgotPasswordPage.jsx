import { ArrowLeft, Mail, MailCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '@/api/auth'
import { FormField } from '@/components/app/FormField'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DevLink } from '@/features/account/DevLink'
import { useApiForm } from '@/hooks/useApiForm'

export function ForgotPasswordPage() {
  const { saving, formError, errorOf, submit } = useApiForm()
  const [sent, setSent] = useState(null) // { message, resetToken }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() => forgotPassword(String(form.get('email') ?? '')))
    if (result.ok) setSent({ message: result.data.message, resetToken: result.data.debug?.reset_token })
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Mot de passe oublié</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Si un compte existe pour cette adresse, tu recevras un lien pour choisir un nouveau mot de passe.</p>

      {sent ? (
        <>
          {/* Toujours le même message, que le compte existe ou non : on ne révèle pas qui est inscrit */}
          <Alert variant="success" className="mt-7">
            <MailCheck aria-hidden="true" />
            <p>{sent.message}</p>
          </Alert>
          <DevLink to={sent.resetToken && `/reset-password?token=${encodeURIComponent(sent.resetToken)}`}>
            Choisir un nouveau mot de passe
          </DevLink>
        </>
      ) : (
        <form className="mt-7 space-y-5" noValidate onSubmit={handleSubmit}>
          {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}
          <FormField id="email" label="Adresse email" icon={Mail} type="email" autoComplete="email" placeholder="awa.diop@example.sn" error={errorOf('email')} />
          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? 'Envoi…' : 'Envoyer le lien'}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />Retour à la connexion
        </Link>
      </p>
    </>
  )
}
