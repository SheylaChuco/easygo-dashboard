/**
 * Card
 * ----
 * Contenedor base reutilizable para KPIs, gráficos y bloques de
 * contenido. Centraliza el estilo "panel" (superficie + borde +
 * esquinas redondeadas) que se repetirá en todos los módulos.
 */
export function Card({ title, action, children, className = "" }) {
  return (
    <div className={`rounded-xl border border-border bg-surface p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between">
          {title && (
            <h2 className="font-display text-sm font-semibold text-text">{title}</h2>
          )}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
