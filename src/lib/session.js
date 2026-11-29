// Tout ce qui concerne la session rangée dans le navigateur, au même endroit

export function saveSession(data) {
  saveTokens(data.access_token, data.refresh_token)
  saveUser(data.user)
}

// Après une modification du profil : seules les informations de l'utilisateur changent
export function saveUser(user) {
  localStorage.setItem('user', JSON.stringify(user))
}

// Après un renouvellement : seuls les jetons changent
export function saveTokens(accessToken, refreshToken) {
  localStorage.setItem('access_token', accessToken)
  localStorage.setItem('refresh_token', refreshToken)
}

export function getAccessToken() {
  return localStorage.getItem('access_token')
}

export function getRefreshToken() {
  return localStorage.getItem('refresh_token')
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user')
}
