import { cn } from '@/lib/utils'

/**
 * Image décorative d'un cours (quand il n'a pas de photo) :
 * une sphère éclairée par la couleur de la catégorie et un panneau en verre.
 * Exemple : <CourseArt color="#7AA2FF" className="aspect-[16/10] w-full rounded-[1.4rem]" />
 *
 * Couleurs utilisées dans la maquette :
 * Développement web #7AA2FF · Data et IA #E6C38A · Design UI/UX #E58FB5 · Bureautique #A99BFF
 */
export function CourseArt({ color = '#7AA2FF', className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative overflow-hidden', className)}
      style={{ background: `radial-gradient(80% 90% at 25% 20%, ${color}99, transparent 60%), #121317` }}
    >
      {/* Grande sphère à la couleur de la catégorie */}
      <div
        className="absolute top-[12%] left-[10%] size-[42%] rounded-full"
        style={{ background: `radial-gradient(circle at 35% 30%, #ffffff, ${color} 30%, #1a1b20 100%)` }}
      />
      {/* Petite sphère brand */}
      <div
        className="absolute right-[12%] bottom-[14%] size-[18%] rounded-full"
        style={{ background: 'radial-gradient(circle at 35% 30%, #ffffff, var(--grad-via) 40%, #14142a 100%)' }}
      />
      {/* Panneau en verre avec des lignes de texte */}
      <div className="absolute top-[30%] left-[38%] h-[48%] w-[48%] rounded-2xl border border-white/25 bg-white/10 p-[5%] backdrop-blur-sm">
        <div className="h-[10%] w-1/2 rounded-full bg-white/55" />
        <div className="mt-[6%] h-[7%] w-3/4 rounded-full bg-white/25" />
        <div className="mt-[18%] h-[7%] w-full rounded-full bg-white/15">
          <div className="h-full w-2/5 rounded-full" style={{ backgroundColor: color }} />
        </div>
      </div>
    </div>
  )
}
