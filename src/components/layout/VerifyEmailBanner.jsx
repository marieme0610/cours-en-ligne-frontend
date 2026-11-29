import { CircleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { Alert } from '@/components/ui/alert'

// Le back refuse certaines actions (s'inscrire à un cours, publier, planifier un live) tant que l'email n'est pas vérifié
export function VerifyEmailBanner() {
  const { user } = useAuth()
  if (!user || user.email_verified) return null
  return (
    <Alert variant="warning" className="mb-6">
      <CircleAlert aria-hidden="true" />
      <p>
        Vérifie ton adresse email pour débloquer toutes les fonctionnalités.{' '}
        <Link to="/verify-email" className="font-semibold underline">Recevoir le lien</Link>
      </p>
    </Alert>
  )
}
