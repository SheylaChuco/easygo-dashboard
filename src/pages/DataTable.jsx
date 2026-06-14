import { useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { Card } from "@/components/ui/Card";
import { StatusLed } from "@/components/ui/StatusLed";

/**
 * DataTable (sección 4.3 del expediente técnico)
 * -----------------------------------------------
 * Tabla completa de registros desde ?action=getAll.
 * Columnas: dispositivo, servicio, voto, emoción, problema, ubicación, fecha, hora.
 * Filtros: búsqueda libre + filtro por voto_general.
 */

const VOTO_OPTIONS = ["TODOS", "EXCELENTE", "REGULAR", "DEFICIENTE"];

const VOTO_STYLES = {
  EXCELENTE: { text: "text-good", bg: "bg-good/10", border: "border-good/30" },
  REGULAR:   { text: "text-warn", bg: "bg-warn/10", border: "border-warn/30" },
  DEFICIENTE:{ text: "text-bad",  bg: "bg-bad/10",  border: "border-bad/30"  },
};

function VotoBadge({ voto }) {
  const s = VOTO_STYLES[voto] ?? {};
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${s.text} ${s.bg} ${s.border}`}
    >
      {voto}
    </span>
  );
}

function formatFecha(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("es-PE", {
      day: "2-digit", month: "2-digit", year: "numeric",
    });
  } catch (_) { return iso; }
}

function formatHora(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleTimeString("es-PE", {
      hour: "2-digit", minute: "2-digit", hour12: false,
    });
  } catch (_) { return iso; }
}

export function DataTable() {
  const { records, loading, error } = useDashboard();
  const [search, setSearch] = useState("");
  const [votoFilter, setVotoFilter] = useState("TODOS");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return records.filter((r) => {
      const matchVoto = votoFilter === "TODOS" || r.voto_general === votoFilter;
      const matchSearch =
        !q ||
        r.servicio?.toLowerCase().includes(q) ||
        r.id_dispositivo?.toLowerCase().includes(q) ||
        r.emocion?.toLowerCase().includes(q) ||
        r.problema?.toLowerCase().includes(q) ||
        r.ubicacion?.toLowerCase().includes(q);
      return matchVoto && matchSearch;
    });
  }, [records, search, votoFilter]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="font-mono text-sm text-text-muted animate-pulse">
          Cargando registros…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <StatusLed status="bad" label="Sin conexión al API" />
        <p className="font-mono text-xs text-text-muted">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de filtros */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Búsqueda libre */}
        <div className="relative flex-1 min-w-48">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="text"
            placeholder="Buscar servicio, dispositivo, problema…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-9 font-mono text-sm text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filtro por voto */}
        <div className="flex gap-2">
          {VOTO_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setVotoFilter(opt)}
              className={[
                "rounded-lg border px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors",
                votoFilter === opt
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-surface text-text-muted hover:border-text-muted hover:text-text",
              ].join(" ")}
            >
              {opt}
            </button>
          ))}
        </div>

        <span className="ml-auto font-mono text-xs text-text-muted">
          {filtered.length} / {records.length} registros
        </span>
      </div>

      {/* Tabla */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Disp.", "Servicio", "Voto", "Emoción", "Problema", "Ubicación", "Fecha", "Hora"].map(
                  (col) => (
                    <th
                      key={col}
                      className="pb-3 pr-4 text-left font-mono text-xs uppercase tracking-widest text-text-muted last:pr-0"
                    >
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center font-mono text-xs text-text-muted">
                    Sin resultados para los filtros actuales
                  </td>
                </tr>
              ) : (
                filtered.map((r, i) => (
                  <tr
                    key={r.timestamp ?? i}
                    className="border-b border-border/50 transition-colors hover:bg-surface-2"
                  >
                    <td className="py-3 pr-4 font-mono text-xs text-text-muted">
                      {r.id_dispositivo}
                    </td>
                    <td className="py-3 pr-4 font-medium text-text">{r.servicio}</td>
                    <td className="py-3 pr-4">
                      <VotoBadge voto={r.voto_general} />
                    </td>
                    <td className="py-3 pr-4 text-text-muted">{r.emocion}</td>
                    <td className="py-3 pr-4 text-text-muted">
                      {r.problema === "NINGUNO" ? (
                        <span className="text-border">—</span>
                      ) : (
                        r.problema
                      )}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-text-muted">
                      {r.ubicacion}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-text-muted">
                      {formatFecha(r.fecha)}
                    </td>
                    <td className="py-3 font-mono text-xs text-text-muted">
                      {formatHora(r.hora)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}