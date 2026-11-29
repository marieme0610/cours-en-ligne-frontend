import { request } from '@/api/client'

// --- Sans être connecté ---

// Renvoie { user, access_token, refresh_token, … }
export function login(email, password) {
  return request('/auth/login', { method: 'POST', body: { email, password } })
}

// Renvoie aussi les jetons : on est connecté juste après l'inscription
export function register(input) {
  return request('/auth/register', { method: 'POST', body: input })
}

export function logout(refreshToken) {
  return request('/auth/logout', { method: 'POST', body: { refresh_token: refreshToken } })
}

export function forgotPassword(email) {
  return request('/auth/forgot-password', { method: 'POST', body: { email } })
}

export function resetPassword(input) {
  return request('/auth/reset-password', { method: 'POST', body: input })
}

export function verifyEmail(token) {
  return request('/auth/email/verify', { method: 'POST', body: { token } })
}

// --- Connecté ---

export function getMe() {
  return request('/auth/me', { auth: true })
}

export function updateProfile(name) {
  return request('/auth/profile', { method: 'PATCH', body: { name }, auth: true })
}

export function changePassword(input) {
  return request('/auth/password', { method: 'PATCH', body: input, auth: true })
}

export function changeEmail(input) {
  return request('/auth/email/change', { method: 'POST', body: input, auth: true })
}

export function resendVerification() {
  return request('/auth/email/verification-notification', { method: 'POST', auth: true })
}

export function listSessions() {
  return request('/auth/sessions', { auth: true })
}

export function revokeSession(sessionId) {
  return request(`/auth/sessions/${sessionId}`, { method: 'DELETE', auth: true })
}

export function logoutAll() {
  return request('/auth/logout-all', { method: 'POST', auth: true })
}

export function deactivateAccount(currentPassword) {
  return request('/auth/account', {
    method: 'DELETE',
    body: { current_password: currentPassword, confirmation: 'DESACTIVER' },
    auth: true,
  })
}
