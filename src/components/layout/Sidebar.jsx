import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { StatusLed } from "@/components/ui/StatusLed";
import { useDashboard } from "@/context/DashboardContext";

/**
 * SignalMark
 * ----------
 * Marca/logo del proyecto: 4 barras de "intensidad de señal" creciente,
 * con la última barra en verde (color "good"). Es un guiño directo al
 * mundo del proyecto (un ESP32 emitiendo datos por red) y funciona como
 * elemento de marca sin recurrir a un logo genérico.
 */
function SignalMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="1" y="17" width="4" height="9" rx="1.5" fill="var(--color-text-muted)" />
      <rect x="8.5" y="11" width="4" height="15" rx="1.5" fill="var(--color-accent)" />
      <rect x="16" y="6" width="4" height="20" rx="1.5" fill="var(--color-accent)" />
      <rect x="23.5" y="1" width="4" height="25" rx="1.5" fill="var(--color-good)" />
    </svg>
  );
}

/**
 * NavItem
 * -------
 * Cada enlace del menú. Usa NavLink (React Router) para resaltar la
 * ruta activa: fondo "surface-2" + ícono en color de acento.
 */
function NavItem({ path, label, icon: Icon, onNavigate }) {
  return (
    <NavLink
      to={path}
      end={path === "/"}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          isActive
            ? "bg-surface-2 text-text"
            : "text-text-muted hover:bg-surface-2 hover:text-text",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            strokeWidth={1.75}
            className={isActive ? "text-accent" : ""}
          />
          {label}
        </>
      )}
    </NavLink>
  );
}

/**
 * SidebarFooter
 * -------------
 * Muestra el estado real del sistema derivado del context:
 *   - Sin datos aún    → "idle"
 *   - Error de conexión → "bad"  + mensaje de error
 *   - Refrescando      → "warn" + "Sincronizando…"
 *   - Todo OK          → "good" + id del último dispositivo activo
 */
function SidebarFooter() {
  const { records, error, refreshing, loading } = useDashboard();

  // Estado del LED
  const status = error ? "bad" : refreshing || loading ? "warn" : "good";

  // Etiqueta: último dispositivo visto o mensaje de estado
  let label;
  if (error) {
    label = "Sin conexión";
  } else if (loading) {
    label = "Conectando…";
  } else if (refreshing) {
    label = "Sincronizando…";
  } else if (records.length > 0) {
    // Último dispositivo que envió datos
    const last = [...records].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    )[0];
    label = `${last.id_dispositivo} · activo`;
  } else {
    label = "Sin registros";
  }

  return (
    <div className="border-t border-border px-5 py-4">
      <StatusLed status={status} label={label} pulse={status === "good"} />
    </div>
  );
}

export function Sidebar({ open = false, onClose = () => {} }) {
  return (
    <>
      {/* Overlay oscuro detrás del drawer en móvil */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 flex h-screen w-60 shrink-0 flex-col",
          "border-r border-border bg-surface transition-transform duration-200",
          "lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Marca */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-5">
          <div className="flex items-center gap-3">
            <SignalMark />
            <div>
              <p className="font-display text-base font-semibold leading-none text-text">
                EasyGo
              </p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                Feedback IoT
              </p>
            </div>
          </div>

          {/* Cerrar drawer (solo móvil) */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-text-muted hover:bg-surface-2 hover:text-text lg:hidden"
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.path} {...item} onNavigate={onClose} />
          ))}
        </nav>

        {/* Estado real del sistema */}
        <SidebarFooter />
      </aside>
    </>
  );
}