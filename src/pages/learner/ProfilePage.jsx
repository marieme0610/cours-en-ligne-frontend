import { CheckCircle2, CircleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { DeactivateCard } from '@/features/account/DeactivateCard'
import { EmailForm } from '@/features/account/EmailForm'
import { PasswordForm } from '@/features/account/PasswordForm'
import { ProfileForm } from '@/features/account/ProfileForm'
import { SessionsCard } from '@/features/account/SessionsCard'
import { initialsOf, roleLabels } from '@/lib/user'

const memberSince = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export function ProfilePage() {
  const { user } = useAuth()

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold sm:text-4xl">Mon profil</h1>
        <p className="mt-2 text-muted-foreground">Tes informations, ta sécurité et tes sessions.</p>
      </div>

      <Card className="relative mb-6 flex flex-col gap-5 overflow-hidden p-6 sm:flex-row sm:items-center">
        <span aria-hidden="true" className="pointer-events-none absolute -top-20 -right-10 size-72 rounded-full bg-primary/25 blur-3xl" />
        <Avatar initials={initialsOf(user.name)} size="xl" />
        <div className="relative flex-1">
          <p className="font-display text-2xl font-semibold">{user.name}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="accent">{roleLabels[user.role]}</Badge>
            {user.email_verified ? (
              <Badge variant="success"><CheckCircle2 aria-hidden="true" />Email vérifié</Badge>
            ) : (
              <Link to="/verify-email"><Badge variant="warning"><CircleAlert aria-hidden="true" />Email à vérifier</Badge></Link>
            )}
            {user.created_at && <span className="text-muted-foreground">Membre depuis le {memberSince.format(new Date(user.created_at))}</span>}
          </div>
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileForm />
        <EmailForm />
        <PasswordForm />
        <SessionsCard />
        {/* Le back refuse qu'un administrateur se désactive lui-même */}
        {user.role !== 'admin' && <DeactivateCard />}
      </div>
    </>
  )
}
