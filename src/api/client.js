import { clearSession, getAccessToken, getRefreshToken, saveTokens } from '@/lib/session'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

// Les 401 qui veulent dire « ta session ne vaut plus rien » (et non « mauvais mot de passe »)
const SESSION_ERROR_CODES = ['UNAUTHORIZED', 'SESSION_REVOKED', 'ACCOUNT_DISABLED']

// Une erreur qui garde les informations renvoyées par le back
export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status // 0 = le serveur n'a pas répondu
    this.code = code // ex. VALIDATION_ERROR, INVALID_PASSWORD
    this.details = details // ex. { fieldErrors: { email: [...] } }
  }
}

// Un message lisible pour l'utilisateur
export function messageOf(error) {
  return error.status === 0 ? 'Le serveur ne répond pas. Réessaie dans un instant.' : error.message
}

async function send(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Le serveur ne répond pas.', 0, 'NETWORK_ERROR')
  }
  const payload = await response.json().catch(() => null)
  return { response, payload }
}

function errorCodeOf(result) {
  return result.payload?.error?.code
}

// Un seul renouvellement à la fois : le back refuse qu'un refresh token serve deux fois
let refreshPromise = null

async function refreshTokens() {
  const { response, payload } = await send('/auth/refresh', {
    method: 'POST',
    body: { refresh_token: getRefreshToken() },
  })
  if (!response.ok) throw new ApiError('Session expirée.', response.status, 'SESSION_EXPIRED')
  saveTokens(payload.data.access_token, payload.data.refresh_token)
}

// La session est vraiment terminée : on l'oublie, et on prévient l'application (AuthProvider écoute)
function endSession() {
  clearSession()
  window.dispatchEvent(new Event('auth:logout'))
}

// Ajoute les paramètres non vides à l'adresse : withQuery('/courses', { page: 2, search: '' }) → '/courses?page=2'
export function withQuery(path, params = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value))
  }
  const text = query.toString()
  return text ? `${path}?${text}` : path
}

/**
 * Appelle l'API et renvoie `data` du JSON { success, data } (ou { data, meta } avec withMeta: true).
 * auth: true ajoute le jeton d'accès. S'il a expiré (401 UNAUTHORIZED), on le renouvelle
 * UNE fois avec le refresh token, puis on rejoue la requête.
 */
export async function request(path, { method = 'GET', body, auth = false, withMeta = false } = {}) {
  let result = await send(path, { method, body, token: auth ? getAccessToken() : null })

  if (auth && result.response.status === 401 && errorCodeOf(result) === 'UNAUTHORIZED' && getRefreshToken()) {
    try {
      refreshPromise ??= refreshTokens().finally(() => {
        refreshPromise = null
      })
      await refreshPromise
      result = await send(path, { method, body, token: getAccessToken() })
    } catch {
      // Le refresh token est expiré ou révoqué : on garde le 401 d'origine
    }
  }

  if (auth && result.response.status === 401 && SESSION_ERROR_CODES.includes(errorCodeOf(result))) {
    endSession()
  }

  if (!result.response.ok) {
    const error = result.payload?.error ?? {}
    throw new ApiError(error.message ?? 'Erreur inattendue.', result.response.status, error.code, error.details)
  }
  // 204 No Content : pas de corps
  if (result.response.status === 204) return null
  return withMeta ? { data: result.payload.data, meta: result.payload.meta } : result.payload.data
}
