import { MapPinOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24">
      <div className="glass flex flex-col items-center rounded-3xl px-6 py-14 text-center">
        <span className="brand grid size-14 place-items-center rounded-2xl"><MapPinOff aria-hidden="true" className="size-6" /></span>
        <h1 className="mt-5 text-lg font-semibold">Cette page n’existe pas</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Le lien est peut-être incomplet, ou la page a été déplacée.</p>
        <Button asChild className="mt-6"><Link to="/catalog">Ouvrir le catalogue</Link></Button>
      </div>
    </div>
  )
}
