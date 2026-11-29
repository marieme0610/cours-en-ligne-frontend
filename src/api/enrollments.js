import { request } from '@/api/client'

// Mes inscriptions, avec la progression et les leçons terminées
export function getMyEnrollments() {
  return request('/enrollments/me', { auth: true })
}

// status : "completed" (leçon terminée) ou "in_progress" (annuler)
export function updateLessonProgress(enrollmentId, lessonId, status) {
  return request(`/enrollments/${enrollmentId}/lessons/${lessonId}/progress`, {
    method: 'PUT',
    body: { status },
    auth: true,
  })
}
