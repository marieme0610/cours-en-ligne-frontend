import { ChevronLeft, ChevronRight, LogOut, Mail, Lock, Search, UserPlus, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { messageOf } from '@/api/client'
import { createUser, listUsers, revokeUserSessions, updateUserActive, updateUserRole } from '@/api/users'
import { useAuth } from '@/auth/AuthContext'
import { FormField } from '@/components/app/FormField'
import { IconInput } from '@/components/app/IconInput'
import { ErrorState, LoadingState } from '@/components/app/LoadingState'
import { Alert } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PasswordRules } from '@/features/account/PasswordRules'
import { useApi } from '@/hooks/useApi'
import { useApiForm } from '@/hooks/useApiForm'
import { formatDate } from '@/lib/course'
import { initialsOf, roleLabels } from '@/lib/user'
import { cn } from '@/lib/utils'

const PER_PAGE = 10
const roleTabs = [{ role: '', label: 'Tous' }, ...Object.entries(roleLabels).map(([role, label]) => ({ role, label }))]

function CreateUserForm({ onCreated, onClose }) {
  const { saving, formError, errorOf, submit } = useApiForm()
  const [password, setPassword] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await submit(() =>
      createUser({
        name: String(form.get('new-name') ?? ''),
        email: String(form.get('new-email') ?? ''),
        password,
        password_confirmation: String(form.get('new-password-confirmation') ?? ''),
        role: String(form.get('role') ?? 'learner'),
        email_verified: form.get('email_verified') === 'on',
      }),
    )
    if (result.ok) onCreated(result.data)
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Créer un compte</CardTitle>
        <Button variant="ghost" size="icon" aria-label="Fermer" onClick={onClose}><X /></Button>
      </CardHeader>
      <CardContent>
        <form className="grid gap-5 md:grid-cols-2" noValidate onSubmit={handleSubmit}>
          {formError && <Alert variant="destructive" className="md:col-span-2"><p>{formError}</p></Alert>}
          <FormField id="new-name" label="Nom complet" icon={UserRound} error={errorOf('name')} />
          <FormField id="new-email" label="Adresse email" icon={Mail} type="email" error={errorOf('email')} />
          <div className="space-y-3">
            <FormField id="new-password" label="Mot de passe" icon={Lock} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={errorOf('password')} />
            <PasswordRules value={password} />
          </div>
          <FormField id="new-password-confirmation" label="Confirmer le mot de passe" icon={Lock} type="password" autoComplete="new-password" error={errorOf('password_confirmation')} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-role">Rôle</Label>
            <NativeSelect id="new-role" name="role" defaultValue="learner">
              {Object.entries(roleLabels).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
            </NativeSelect>
          </div>
          <label className="flex items-center gap-3 self-end rounded-2xl border border-input bg-secondary px-4 py-3 text-sm font-medium">
            <input type="checkbox" name="email_verified" className="accent-primary" />
            Adresse email déjà vérifiée
          </label>
          <div className="flex gap-3 md:col-span-2">
            <Button type="submit" disabled={saving}><UserPlus />{saving ? 'Création…' : 'Créer le compte'}</Button>
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// Une ligne du tableau, avec ses actions (rôle, activer/désactiver, déconnecter partout)
function UserRow({ user, isMe, onUpdated }) {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function run(key, action, successText) {
    setBusy(key)
    setError('')
    setNotice('')
    try {
      const updated = await action()
      if (updated?.id) onUpdated(updated)
      if (successText) setNotice(successText)
    } catch (err) {
      setError(messageOf(err))
    } finally {
      setBusy('')
    }
  }

  return (
    <TableRow className={cn(!user.is_active && 'text-muted-foreground')}>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar initials={initialsOf(user.name)} size="sm" className={cn(!user.is_active && 'opacity-40')} />
          <div>
            <p className="font-semibold">{user.name}{isMe && <span className="ml-1.5 text-xs font-normal text-muted-foreground">(toi)</span>}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            {error && <p className="mt-1 text-xs font-semibold text-destructive">{error}</p>}
            {notice && <p className="mt-1 text-xs font-semibold text-success">{notice}</p>}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <label htmlFor={`role-${user.id}`} className="sr-only">Rôle de {user.name}</label>
        <NativeSelect
          id={`role-${user.id}`}
          value={user.role}
          disabled={busy === 'role'}
          onChange={(event) => run('role', () => updateUserRole(user.id, event.target.value), 'Rôle modifié, sessions déconnectées.')}
          className="h-9 min-w-36 text-sm"
        >
          {Object.entries(roleLabels).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
        </NativeSelect>
      </TableCell>
      <TableCell>{user.is_active ? <Badge variant="success">Actif</Badge> : <Badge variant="muted">Désactivé</Badge>}</TableCell>
      <TableCell>{user.email_verified ? 'Vérifié' : <Badge variant="warning">En attente</Badge>}</TableCell>
      <TableCell>{formatDate(user.created_at)}</TableCell>
      <TableCell>
        <div className="flex justify-end gap-1.5">
          {!isMe && (
            <Button size="sm" variant={user.is_active ? 'ghost' : 'glass'} disabled={busy === 'active'} onClick={() => run('active', () => updateUserActive(user.id, !user.is_active))}>
              {user.is_active ? 'Désactiver' : 'Réactiver'}
            </Button>
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Déconnecter ${user.name} de tous ses appareils`}
            title="Déconnecter de tous les appareils"
            disabled={busy === 'revoke'}
            onClick={() => run('revoke', () => revokeUserSessions(user.id), 'Sessions déconnectées.')}
          >
            <LogOut />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

export function AdminUsersPage() {
  const { user: me } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const role = searchParams.get('role') ?? ''
  const search = searchParams.get('search') ?? ''
  const page = Number(searchParams.get('page') ?? 1)
  const [showForm, setShowForm] = useState(false)
  const [createdNotice, setCreatedNotice] = useState('')

  const { data, loading, error, reload, setData } = useApi(
    () => listUsers({ role, search, page, per_page: PER_PAGE }),
    [role, search, page],
  )

  function urlWith(changes) {
    const params = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, String(value))
      else params.delete(key)
    }
    const text = params.toString()
    return text ? `/admin/users?${text}` : '/admin/users'
  }

  function handleSearch(event) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('search') ?? '').trim()
    const params = new URLSearchParams(searchParams)
    if (value) params.set('search', value)
    else params.delete('search')
    params.delete('page')
    setSearchParams(params)
  }

  function handleUpdated(updated) {
    setData((current) => ({ ...current, data: current.data.map((user) => (user.id === updated.id ? updated : user)) }))
  }

  function handleCreated(user) {
    setShowForm(false)
    setCreatedNotice(`Le compte de ${user.name} a été créé.`)
    reload()
  }

  const users = data?.data ?? []
  const total = data?.meta?.total ?? 0
  const totalPages = data?.meta?.total_pages ?? 1
  const first = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const last = Math.min(page * PER_PAGE, total)

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Utilisateurs</h1>
          <p className="mt-2 text-muted-foreground">Tous les comptes de la plateforme.</p>
        </div>
        {!showForm && <Button onClick={() => setShowForm(true)}><UserPlus />Créer un compte</Button>}
      </div>

      {showForm && <CreateUserForm onCreated={handleCreated} onClose={() => setShowForm(false)} />}
      {createdNotice && <Alert variant="success" className="mb-6"><p>{createdNotice}</p></Alert>}

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filtrer par rôle" className="glass inline-flex w-fit flex-wrap gap-1 rounded-full p-1">
          {roleTabs.map((tab) => (
            <Link
              key={tab.label}
              to={urlWith({ role: tab.role, page: '' })}
              aria-current={role === tab.role ? 'page' : undefined}
              className={cn('rounded-full px-4 py-1.5 text-sm font-semibold', role === tab.role ? 'brand' : 'text-muted-foreground hover:text-foreground')}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <form key={search} role="search" onSubmit={handleSearch} className="w-full lg:w-80">
          <label htmlFor="user-search" className="sr-only">Rechercher par nom ou email</label>
          <IconInput icon={Search} id="user-search" name="search" type="search" defaultValue={search} placeholder="Nom ou email, puis Entrée" />
        </form>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingState label="Chargement des comptes…" />}

      {data && (
        <Card className={cn('overflow-x-auto transition-opacity', loading && 'opacity-60')}>
          <Table className="min-w-[60rem]">
            <TableHeader>
              <tr>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Compte</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Inscrit le</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {users.length === 0 && (
                <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Aucun compte ne correspond.</TableCell></TableRow>
              )}
              {users.map((user) => (
                <UserRow key={user.id} user={user} isMe={user.id === me?.id} onUpdated={handleUpdated} />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {total > 0 && (
        <nav aria-label="Pagination" className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">{first}–{last} sur <span className="font-semibold text-foreground">{total}</span></p>
          <div className="glass flex items-center gap-1 rounded-full p-1">
            {page > 1 ? (
              <Link to={urlWith({ page: page - 1 })} aria-label="Page précédente" className="grid size-9 place-items-center rounded-full hover:bg-secondary"><ChevronLeft className="size-4" /></Link>
            ) : (
              <span aria-disabled="true" className="grid size-9 place-items-center rounded-full opacity-30"><ChevronLeft className="size-4" /></span>
            )}
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
              <Link key={number} to={urlWith({ page: number })} aria-current={number === page ? 'page' : undefined} className={cn('grid size-9 place-items-center rounded-full text-sm font-semibold', number === page ? 'brand' : 'hover:bg-secondary')}>
                {number}
              </Link>
            ))}
            {page < totalPages ? (
              <Link to={urlWith({ page: page + 1 })} aria-label="Page suivante" className="grid size-9 place-items-center rounded-full hover:bg-secondary"><ChevronRight className="size-4" /></Link>
            ) : (
              <span aria-disabled="true" className="grid size-9 place-items-center rounded-full opacity-30"><ChevronRight className="size-4" /></span>
            )}
          </div>
        </nav>
      )}
    </>
  )
}
