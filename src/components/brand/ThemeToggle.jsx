import { Moon, Sun } from 'lucide-react'

const STORAGE_KEY = 'theme'

function savedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/**
 * Bascule clair / sombre sans useState : une case à cocher cachée.
 * Le CSS (:root:has(#theme-light:checked)) change les variables du thème.
 * Le choix est mémorisé dans le navigateur : il est repris à la page suivante.
 */
export function ThemeToggle() {
  function handleChange(event) {
    try {
      localStorage.setItem(STORAGE_KEY, event.target.checked ? 'light' : 'dark')
    } catch {
      // Stockage indisponible (navigation privée stricte) : le thème vaut pour cette page seulement
    }
  }

  return (
    <label className="glass relative grid size-10 cursor-pointer place-items-center rounded-full" title="Changer de thème">
      <input
        id="theme-light"
        type="checkbox"
        className="peer sr-only"
        aria-label="Activer le mode clair"
        defaultChecked={savedTheme() === 'light'}
        onChange={handleChange}
      />
      <Sun aria-hidden="true" className="size-4 peer-checked:hidden" />
      <Moon aria-hidden="true" className="hidden size-4 peer-checked:block" />
    </label>
  )
}
