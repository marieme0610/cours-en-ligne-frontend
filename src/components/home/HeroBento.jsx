import { CheckCircle2, PlayCircle, Users } from 'lucide-react'
import { CourseArt } from '@/components/brand/CourseArt'
import { Avatar } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'

/** Illustration de l'accueil et des pages de connexion : des panneaux en verre en grille "bento". */
export function HeroBento() {
  return (
    <div aria-hidden="true" className="grid grid-cols-6 gap-3 sm:gap-4">
      <div className="glass col-span-6 overflow-hidden rounded-3xl p-2 sm:col-span-4">
        <CourseArt color="#7AA2FF" className="aspect-[16/8] w-full rounded-[1.4rem]" />
        <div className="px-3 pt-3 pb-2">
          <p className="text-xs text-muted-foreground">Reprendre</p>
          <p className="font-display text-base font-semibold">Construire une API avec Node.js</p>
          <div className="mt-3 flex items-center gap-3">
            <Progress value={42} color="#7AA2FF" />
            <span className="shrink-0 text-xs font-semibold">42 %</span>
          </div>
        </div>
      </div>

      <div className="col-span-6 grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-1 sm:gap-4">
        <div className="brand flex flex-col justify-between rounded-3xl p-5">
          <PlayCircle className="size-6" />
          <div>
            <p className="font-display text-4xl font-semibold">8</p>
            <p className="text-sm font-semibold">cours gratuits</p>
          </div>
        </div>
        <div className="glass flex flex-col justify-between rounded-3xl p-5">
          <Users className="size-5 text-muted-foreground" />
          <div>
            <div className="flex -space-x-2">
              <Avatar initials="AD" size="sm" className="ring-2 ring-background" />
              <Avatar initials="CM" size="sm" className="from-[#E58FB5] to-[#9B4B78] ring-2 ring-background" />
              <Avatar initials="FN" size="sm" className="from-[#8FD6B5] to-[#3C8C68] ring-2 ring-background" />
              <Avatar initials="MD" size="sm" className="from-[#A99BFF] to-[#5D4FC0] ring-2 ring-background" />
            </div>
            <p className="mt-2 text-sm font-semibold">+190 apprenants</p>
          </div>
        </div>
      </div>

      <div className="glass col-span-6 rounded-3xl p-5">
        <p className="text-xs text-muted-foreground">Prochaines leçons</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          <li className="flex items-center gap-2.5 rounded-2xl bg-secondary px-3 py-2.5 text-sm">
            <PlayCircle className="size-4 shrink-0 text-primary" />
            <span className="truncate">Les middlewares</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-2xl bg-secondary px-3 py-2.5 text-sm">
            <CheckCircle2 className="size-4 shrink-0 text-muted-foreground/60" />
            <span className="truncate">Valider les entrées avec Zod</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-2xl bg-secondary px-3 py-2.5 text-sm">
            <CheckCircle2 className="size-4 shrink-0 text-muted-foreground/60" />
            <span className="truncate">Hacher les mots de passe</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
