import { request, withQuery } from '@/api/client'

// auth: true envoie le jeton s'il existe ; sans connexion, le back répond en visiteur (cours publiés)

// Renvoie { data: [cours], meta: { page, per_page, total, total_pages } }
export function listCourses(params = {}) {
  return request(withQuery('/courses', params), { auth: true, withMeta: true })
}

export function getCourse(id) {
  return request(`/courses/${id}`, { auth: true })
}

export function createCourse(input) {
  return request('/courses', { method: 'POST', body: input, auth: true })
}

export function updateCourse(id, input) {
  return request(`/courses/${id}`, { method: 'PATCH', body: input, auth: true })
}

export function deleteCourse(id) {
  return request(`/courses/${id}`, { method: 'DELETE', auth: true })
}

export function publishCourse(id) {
  return request(`/courses/${id}/publish`, { method: 'POST', auth: true })
}

export function addModule(courseId, title) {
  return request(`/courses/${courseId}/modules`, { method: 'POST', body: { title }, auth: true })
}

export function addLesson(moduleId, input) {
  return request(`/courses/modules/${moduleId}/lessons`, { method: 'POST', body: input, auth: true })
}

// --- Inscriptions liées à un cours ---

export function enrollInCourse(courseId) {
  return request(`/courses/${courseId}/enroll`, { method: 'POST', auth: true })
}

export function listCourseEnrollments(courseId) {
  return request(`/courses/${courseId}/enrollments`, { auth: true })
}

export function enrollLearner(courseId, email) {
  return request(`/courses/${courseId}/enrollments`, { method: 'POST', body: { email }, auth: true })
}
