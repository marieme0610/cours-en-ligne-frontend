import { request, withQuery } from '@/api/client'

// Administration des comptes (réservé aux administrateurs)

export function listUsers(params = {}) {
  return request(withQuery('/users', params), { auth: true, withMeta: true })
}

export function createUser(input) {
  return request('/users', { method: 'POST', body: input, auth: true })
}

export function updateUserRole(id, role) {
  return request(`/users/${id}/role`, { method: 'PATCH', body: { role }, auth: true })
}

export function updateUserActive(id, isActive) {
  return request(`/users/${id}/active`, { method: 'PATCH', body: { is_active: isActive }, auth: true })
}

export function revokeUserSessions(id) {
  return request(`/users/${id}/revoke-sessions`, { method: 'POST', auth: true })
}
