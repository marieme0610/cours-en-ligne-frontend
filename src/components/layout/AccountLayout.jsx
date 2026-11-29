import { useAuth } from '@/auth/AuthContext'
import { AdminLayout } from './AdminLayout'
import { LearnerLayout } from './LearnerLayout'
import { TeacherLayout } from './TeacherLayout'

const layoutByRole = {
  learner: LearnerLayout,
  teacher: TeacherLayout,
  admin: AdminLayout,
}

// Les pages communes à tous les rôles (le profil) gardent les onglets de l'espace de l'utilisateur
export function AccountLayout() {
  const { user } = useAuth()
  const Layout = layoutByRole[user?.role] ?? LearnerLayout
  return <Layout />
}
