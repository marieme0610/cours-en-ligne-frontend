import { Label } from '@/components/ui/label'

// Un champ de formulaire : label, contrôle (en enfant) et message d'erreur relié au contrôle
export function LiveField({ id, label, error, optional = false, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="flex items-baseline justify-between">
        {label}
        {optional && <span className="text-xs font-medium text-muted-foreground">Facultatif</span>}
      </Label>
      {children}
      {error && <p id={`${id}-error`} className="text-xs font-semibold text-destructive">{error}</p>}
    </div>
  )
}
