import { request } from '@/api/client'

// Tous les appels HTTP des lives passent par ce fichier : les pages ne connaissent pas les URL.

// --- Formateur (connecté) ---
export function listMyLives() {
  return request('/lives', { auth: true })
}

export function getLive(id) {
  return request(`/lives/${id}`, { auth: true })
}

export function scheduleLive(input) {
  return request('/lives', { method: 'POST', body: input, auth: true })
}

export function startLive(id) {
  return request(`/lives/${id}/start`, { method: 'POST', auth: true })
}

export function endLive(id) {
  return request(`/lives/${id}/end`, { method: 'POST', auth: true })
}

export function admitParticipant(id, participantId) {
  return request(`/lives/${id}/participants/${participantId}/admit`, { method: 'POST', auth: true })
}

export function decidePresentation(id, requestId, approve) {
  const action = approve ? 'approve' : 'reject'
  return request(`/lives/${id}/presentation-requests/${requestId}/${action}`, { method: 'POST', auth: true })
}

// --- Apprenant connecté (accès direct, s'il suit les cours du formateur) ---
export function listAvailableLives() {
  return request('/lives/available', { auth: true })
}

// Renvoie { participant, ticket, slug } : le ticket s'utilise ensuite comme celui d'un invité
export function learnerJoinLive(id) {
  return request(`/lives/${id}/learner-join`, { method: 'POST', auth: true })
}

// --- Invité (public, avec son ticket) ---
export function getPublicLive(slug) {
  return request(`/lives/public/${encodeURIComponent(slug)}`)
}

export function joinLive(slug, input) {
  return request(`/lives/public/${encodeURIComponent(slug)}/join`, { method: 'POST', body: input })
}

export function getParticipantToken(ticket) {
  return request('/lives/participant/token', { method: 'POST', body: { ticket } })
}

export function requestPresentation(ticket) {
  return request('/lives/participant/presentation-requests', { method: 'POST', body: { ticket } })
}
