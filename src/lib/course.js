// Tout ce qui sert à afficher un cours, au même endroit

export const levelLabels = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
}

// Le niveau en points pleins : Débutant ●○○, Intermédiaire ●●○, Avancé ●●●
export const levelDots = { beginner: 1, intermediate: 2, advanced: 3 }

export const statusLabels = { draft: 'Brouillon', published: 'Publié', archived: 'Archivé' }
export const statusVariants = { draft: 'warning', published: 'success', archived: 'muted' }

/**
 * Chaque catégorie a sa couleur (celles du thème : --color-web, --color-data…).
 * Les classes sont écrites en entier : Tailwind ne génère que les noms qu'il trouve tels quels.
 */
const categoryStyles = {
  web: { color: '#7AA2FF', dot: 'bg-web', text: 'text-web' },
  data: { color: '#E6C38A', dot: 'bg-data', text: 'text-data' },
  design: { color: '#E58FB5', dot: 'bg-design', text: 'text-design' },
  office: { color: '#A99BFF', dot: 'bg-office', text: 'text-office' },
}

// Le slug vient de la base ("developpement-web", "data-et-ia"…) : on reconnaît un mot-clé
const keywords = [
  ['web', 'web'],
  ['data', 'data'],
  ['ia', 'data'],
  ['design', 'design'],
  ['bureau', 'office'],
  ['office', 'office'],
]

const fallbackOrder = ['web', 'data', 'design', 'office']

export function categoryStyle(category) {
  if (!category) return categoryStyles.web
  const slug = category.slug ?? ''
  const match = keywords.find(([word]) => slug.includes(word))
  if (match) return categoryStyles[match[1]]
  // Catégorie inconnue : une couleur stable, tirée de son nom
  const index = [...(category.name ?? '')].reduce((sum, char) => sum + char.charCodeAt(0), 0) % fallbackOrder.length
  return categoryStyles[fallbackOrder[index]]
}

export function formatDuration(minutes) {
  if (!minutes) return '—'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
export function formatDate(iso) {
  return iso ? dateFormatter.format(new Date(iso)) : '—'
}

export function plural(count, word, pluralWord = `${word}s`) {
  return `${count} ${count > 1 ? pluralWord : word}`
}
