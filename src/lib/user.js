// Où envoyer chaque rôle après la connexion
export const homeByRole = {
  learner: '/learner/dashboard',
  teacher: '/teacher/dashboard',
  admin: '/admin/users',
}

export const roleLabels = {
  learner: 'Apprenant',
  teacher: 'Formateur',
  admin: 'Administrateur',
}

// "Awa Ndiaye" → "AN"
export function initialsOf(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
