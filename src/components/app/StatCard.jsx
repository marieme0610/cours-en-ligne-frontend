/** Une statistique en verre ; `color` = teinte de l'icône (hex). */
export function StatCard({ label, value, icon: Icon, color = 'var(--primary)' }) {
  return (
    <div className="glass rounded-3xl p-5">
      <span className="grid size-10 place-items-center rounded-xl" style={{ backgroundColor: `${color}22`, color }}>
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <dt className="mt-4 text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-display text-3xl font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
