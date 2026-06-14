import { useLocation } from "react-router-dom";
import { Menu, RefreshCw } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { StatusLed } from "@/components/ui/StatusLed";
import { useDashboard } from "@/context/DashboardContext";

/**
 * Topbar
 * ------
 * Actualizado para conectar:
 *   - StatusLed al estado real del API (error → "bad", refreshing → "warn", ok → "good")
 *   - Botón Actualizar llama a refresh() del hook y muestra spinner mientras refresca
 *   - Hora de última sync real (lastSync del hook)
 */
export function Topbar({ onMenuClick = () => {} }) {
  const location = useLocation();
  const { error, refreshing, lastSync, refresh } = useDashboard();

  const current =
    NAV_ITEMS.find((item) =>
      item.path === "/"
        ? location.pathname === "/"
        : location.pathname.startsWith(item.path)
    ) ?? NAV_ITEMS[0];

  // Estado semántico del LED: error → bad, refrescando → warn, ok → good
  const systemStatus = error ? "bad" : refreshing ? "warn" : "good";
  const systemLabel  = error
    ? "Error de conexión"
    : refreshing
    ? "Sincronizando…"
    : "Sistema en línea";

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text lg:hidden"
          aria-label="Abrir menú de navegación"
        >
          <Menu size={20} strokeWidth={1.75} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-lg font-semibold text-text">
            {current.label}
          </h1>
          <p className="hidden truncate text-xs text-text-muted sm:block">
            {current.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden sm:block">
          <StatusLed status={systemStatus} label={systemLabel} />
        </div>

        {lastSync && (
          <div className="hidden items-center gap-2 font-mono text-xs text-text-muted md:flex">
            <span>Última sync:</span>
            <span className="text-text">
              {lastSync.toLocaleTimeString("es-PE", { hour12: false })}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            strokeWidth={1.75}
            className={refreshing ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">
            {refreshing ? "Actualizando…" : "Actualizar"}
          </span>
        </button>
      </div>
    </header>
  );
}