const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatLiveDate(iso) {
  return iso ? dateTimeFormatter.format(new Date(iso)) : '—'
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`
}

// Les trois façons d'entrer dans un live
export const accessModes = {
  enrolled: {
    label: 'Mes apprenants',
    description: 'Seuls les apprenants qui suivent tes cours entrent, avec leur compte. Pas de lien public.',
  },
  public: {
    label: 'Lien public direct',
    description: 'Toute personne qui a le lien entre directement, sans attendre.',
  },
  waiting_room: {
    label: 'Lien public avec salle d’attente',
    description: 'Les invités attendent : tu vois leurs demandes et tu les acceptes une par une.',
  },
}

// Le ticket d'un participant est rangé dans sessionStorage, par live (voir LiveJoinPage)
export const ticketKey = (slug) => `live-ticket:${slug}`

export const liveStatusLabels = {
  scheduled: 'Planifié',
  live: 'En direct',
  ended: 'Terminé',
}

export const liveStatusVariants = {
  scheduled: 'muted',
  live: 'success',
  ended: 'default',
}
