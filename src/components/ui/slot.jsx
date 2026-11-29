import { Children, cloneElement, isValidElement } from 'react'
import { cn } from '@/lib/utils'

/**
 * Version simple du Slot de Radix (utilisé par shadcn pour `asChild`).
 * Au lieu d'afficher sa propre balise, le composant donne ses classes à son enfant.
 * <Button asChild><Link to="/x">Ok</Link></Button> → un <a> avec le style du bouton.
 */
export function Slot({ children, className, ...props }) {
  const child = Children.only(children)
  if (!isValidElement(child)) return null
  return cloneElement(child, {
    ...props,
    ...child.props,
    className: cn(className, child.props.className),
  })
}
