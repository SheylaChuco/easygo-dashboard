/**
 * StatusLed
 * ---------
 * Pequeño indicador circular inspirado en las luces piloto de los
 * paneles de control industriales (ej. el LED de estado de un ESP32).
 *
 * Es el "elemento de firma" visual del dashboard: se repite en el
 * Topbar (estado general del sistema) y en el módulo de Estado IoT
 * (estado por dispositivo), reforzando la idea de "panel de control"
 * de un sistema físico real.
 *
 * Variantes de estado (alineadas a los colores semánticos del
 * expediente técnico: verde=excelente, amarillo=regular, rojo=deficiente):
 *  - "good"  -> verde, ej. dispositivo conectado / dato EXCELENTE
 *  - "warn"  -> amarillo, ej. respuesta lenta / dato REGULAR
 *  - "bad"   -> rojo, ej. desconectado / dato DEFICIENTE
 *  - "idle"  -> gris, ej. sin datos todavía
 */

const VARIANTS = {
  good: {
    dot: "bg-good",
    glow: "shadow-[0_0_10px_2px_var(--color-good)]",
  },
  warn: {
    dot: "bg-warn",
    glow: "shadow-[0_0_10px_2px_var(--color-warn)]",
  },
  bad: {
    dot: "bg-bad",
    glow: "shadow-[0_0_10px_2px_var(--color-bad)]",
  },
  idle: {
    dot: "bg-text-muted",
    glow: "",
  },
};

export function StatusLed({ status = "idle", label, pulse = true }) {
  const variant = VARIANTS[status] ?? VARIANTS.idle;
  const showPulse = pulse && status !== "idle";

  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        {/* Anillo animado: simula el "parpadeo" de una luz piloto activa */}
        {showPulse && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full ${variant.dot} opacity-60 animate-ping`}
          />
        )}
        {/* Punto fijo con resplandor (glow) */}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${variant.dot} ${variant.glow}`}
        />
      </span>
      {label && (
        <span className="font-mono text-xs text-text-muted">{label}</span>
      )}
    </span>
  );
}
