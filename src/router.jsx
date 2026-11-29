import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from '@/auth/ProtectedRoute'
import { AccountLayout } from '@/components/layout/AccountLayout'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { LearnerLayout } from '@/components/layout/LearnerLayout'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage'
import { EnrollmentsPage } from '@/pages/learner/EnrollmentsPage'
import { LearnerDashboardPage } from '@/pages/learner/LearnerDashboardPage'
import { LearnerLivesPage } from '@/pages/learner/LearnerLivesPage'
import { LessonPlayerPage } from '@/pages/learner/LessonPlayerPage'
import { ProfilePage } from '@/pages/learner/ProfilePage'
import { CatalogPage } from '@/pages/public/CatalogPage'
import { CourseDetailPage } from '@/pages/public/CourseDetailPage'
import { HomePage } from '@/pages/public/HomePage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { CourseBuilderPage } from '@/pages/teacher/CourseBuilderPage'
import { CourseEnrollmentsPage } from '@/pages/teacher/CourseEnrollmentsPage'
import { CourseCreatePage } from '@/pages/teacher/CourseCreatePage'
import { CourseEditPage } from '@/pages/teacher/CourseEditPage'
import { LiveConsolePage } from '@/pages/teacher/LiveConsolePage'
import { TeacherCoursesPage } from '@/pages/teacher/TeacherCoursesPage'
import { TeacherDashboardPage } from '@/pages/teacher/TeacherDashboardPage'
import { TeacherLivesPage } from '@/pages/teacher/TeacherLivesPage'
import { LiveJoinPage } from '@/pages/live/LiveJoinPage'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          {/* Connexion et inscription : seulement si on n'est pas déjà connecté */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Page publique d'un invité à un live (plein écran) */}
        <Route path="/live/:slug" element={<LiveJoinPage />} />

        {/* Le profil : tous les rôles, avec les onglets de leur espace */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AccountLayout />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['learner']} />}>
          {/* Le lecteur de leçon est en plein écran, hors du layout tableau de bord */}
          <Route path="/learner/courses/:id/lessons/:lessonId" element={<LessonPlayerPage />} />
          <Route element={<LearnerLayout />}>
            <Route path="/learner/dashboard" element={<LearnerDashboardPage />} />
            <Route path="/learner/enrollments" element={<EnrollmentsPage />} />
            <Route path="/learner/lives" element={<LearnerLivesPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['teacher', 'admin']} />}>
          {/* La console d'un live est en plein écran */}
          <Route path="/teacher/lives/:sessionId" element={<LiveConsolePage />} />
          <Route element={<TeacherLayout />}>
            <Route path="/teacher/dashboard" element={<TeacherDashboardPage />} />
            <Route path="/teacher/courses" element={<TeacherCoursesPage />} />
            <Route path="/teacher/courses/new" element={<CourseCreatePage />} />
            <Route path="/teacher/courses/:id/edit" element={<CourseEditPage />} />
            <Route path="/teacher/courses/:id/builder" element={<CourseBuilderPage />} />
            <Route path="/teacher/courses/:id/enrollments" element={<CourseEnrollmentsPage />} />
            <Route path="/teacher/lives" element={<TeacherLivesPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
