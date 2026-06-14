/**
 * PlaceholderPage
 * ---------------
 * Vista temporal para los módulos que todavía no tienen lógica/datos.
 * En vez de dejar la pantalla en blanco, muestra:
 *  - El nombre del módulo
 *  - Una breve descripción de su función (según el expediente técnico)
 *  - Una checklist de lo que se implementará en la siguiente fase
 *
 * El borde punteado + la etiqueta "Módulo en construcción" comunican
 * intencionalmente que es un placeholder, sin verse como un error.
 * Cuando conectemos cada módulo al API real, este componente se
 * reemplaza por el contenido definitivo de cada página.
 */
export function PlaceholderPage({ title, description, items = [] }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border p-12 text-center">
      <span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-accent">
        Módulo en construcción
      </span>

      <h2 className="font-display text-2xl font-semibold text-text">{title}</h2>

      <p className="max-w-md text-sm text-text-muted">{description}</p>

      {items.length > 0 && (
        <ul className="mt-2 space-y-1.5 text-left">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm text-text-muted"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
