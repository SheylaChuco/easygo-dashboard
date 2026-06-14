import { useMemo } from "react";
import { useDashboard } from "@/context/DashboardContext";
import { Card } from "@/components/ui/Card";
import { StatusLed } from "@/components/ui/StatusLed";
import { AlertTriangle, Clock } from "lucide-react";

/**
 * DashboardHome (sección 4.1 del expediente técnico)
 * ---------------------------------------------------
 * KPIs reales desde ?action=summary + datos derivados de ?action=getAll:
 *   - 4 KPI cards (total, excelente, regular, deficiente)
 *   - Alerta ejecutiva: servicio más crítico
 *   - Hora pico: franja horaria con más feedback (Nivel 2)
 *   - Actividad reciente: últimos 5 registros
 */

function pct(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

/* ── KPI card ─────────────────────────────────────────────── */
function KpiCard({ label, value, total, status, accent }) {
  const percentage = pct(value, total);
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-widest text-text-muted">
          {label}
        </span>
        <StatusLed status={status} pulse={false} />
      </div>
      <div className="flex items-end gap-2">
        <span className={`font-display text-4xl font-bold ${accent}`}>{value ?? "—"}</span>
        {total != null && value != null && (
          <span className="mb-1 font-mono text-sm text-text-muted">{percentage}%</span>
        )}
      </div>
      {total != null && value != null && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-surface-2">
          <div
            className={`h-full rounded-full transition-all duration-700 ${accent.replace("text-", "bg-")}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </Card>
  );
}

/* ── Alerta ejecutiva ─────────────────────────────────────── */
function AlertaServicioCritico({ records }) {
  const critico = useMemo(() => {
    const map = {};
    records.forEach(({ servicio, voto_general }) => {
      if (!map[servicio]) map[servicio] = { total: 0, deficiente: 0 };
      map[servicio].total++;
      if (voto_general === "DEFICIENTE") map[servicio].deficiente++;
    });
    return Object.entries(map)
      .filter(([, v]) => v.deficiente > 0)
      .map(([servicio, v]) => ({
        servicio,
        deficiente: v.deficiente,
        total: v.total,
        pct: Math.round((v.deficiente / v.total) * 100),
      }))
      .sort((a, b) => b.pct - a.pct)[0] ?? null;
  }, [records]);

  if (!critico) return null;

  return (
    <div className="flex items-start gap-4 rounded-xl border border-bad/30 bg-bad/5 px-5 py-4">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-bad" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-semibold text-text">
          Servicio crítico: <span className="text-bad">{critico.servicio}</span>
        </p>
        <p className="mt-0.5 text-sm text-text-muted">
          {critico.deficiente} de {critico.total} registros calificados como{" "}
          <span className="font-semibold text-bad">DEFICIENTE</span>{" "}
          <span className="font-mono text-xs">({critico.pct}%)</span>
          {" — "}revisa Analytics para ver los problemas reportados.
        </p>
      </div>
    </div>
  );
}

/* ── Hora pico (Nivel 2) ──────────────────────────────────── */
/**
 * Extrae la hora real del campo `hora` (formato ISO 1899-12-31THH:MM:SS.000Z
 * que Google Sheets usa para serializar horas puras) y calcula la franja
 * de 1 h con más registros.
 *
 * Muestra:
 *  - La hora pico y cuántos registros concentra
 *  - El voto predominante en esa franja (para contexto ejecutivo)
 *  - Mini-barra de actividad por hora (sparkline de 24 segmentos)
 */
function HoraPico({ records }) {
  const { horaPico, porHora } = useMemo(() => {
    const conteo = {}; // { hora_int: { total, EXCELENTE, REGULAR, DEFICIENTE } }

    records.forEach(({ hora, voto_general }) => {
      if (!hora) return;
      try {
        const h = new Date(hora).getHours(); // UTCHours porque la base es 1899-12-31
        if (!conteo[h]) conteo[h] = { total: 0, EXCELENTE: 0, REGULAR: 0, DEFICIENTE: 0 };
        conteo[h].total++;
        if (voto_general in conteo[h]) conteo[h][voto_general]++;
      } catch (_) {}
    });

    // Array de 24 posiciones para el sparkline
    const porHora = Array.from({ length: 24 }, (_, h) => ({
      h,
      total: conteo[h]?.total ?? 0,
      EXCELENTE: conteo[h]?.EXCELENTE ?? 0,
      REGULAR: conteo[h]?.REGULAR ?? 0,
      DEFICIENTE: conteo[h]?.DEFICIENTE ?? 0,
    }));

    const max = Math.max(...porHora.map((x) => x.total));
    if (max === 0) return { horaPico: null, porHora };

    const pico = porHora.reduce((a, b) => (b.total > a.total ? b : a));

    // Voto predominante en la hora pico
    const votoPred = ["EXCELENTE", "REGULAR", "DEFICIENTE"].reduce((a, b) =>
      pico[b] > pico[a] ? b : a
    );

    return { horaPico: { ...pico, votoPred, max }, porHora };
  }, [records]);

  if (!horaPico) return null;

  const VOTO_COLOR = {
    EXCELENTE:  "text-good",
    REGULAR:    "text-warn",
    DEFICIENTE: "text-bad",
  };
  const BAR_COLOR = {
    EXCELENTE:  "bg-good",
    REGULAR:    "bg-warn",
    DEFICIENTE: "bg-bad",
  };

  const fmt = (h) => `${String(h).padStart(2, "0")}:00`;

  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        {/* KPI hora pico */}
        <div className="flex shrink-0 items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
            <Clock size={18} className="text-accent" strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
              Hora pico
            </p>
            <p className="font-display text-2xl font-bold text-text">
              {fmt(horaPico.h)}
            </p>
            <p className="font-mono text-xs text-text-muted">
              {horaPico.total} registro{horaPico.total !== 1 ? "s" : ""} ·{" "}
              <span className={VOTO_COLOR[horaPico.votoPred]}>
                {horaPico.votoPred}
              </span>
            </p>
          </div>
        </div>

        {/* Sparkline 24 h */}
        <div className="flex-1">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-text-muted">
            Actividad por hora del día
          </p>
          <div className="flex h-10 items-end gap-px">
            {porHora.map(({ h, total, EXCELENTE, REGULAR, DEFICIENTE: DEF }) => {
              const height = horaPico.max > 0 ? (total / horaPico.max) * 100 : 0;
              // Color de la barra = voto predominante en esa hora
              const pred =
                EXCELENTE >= REGULAR && EXCELENTE >= DEF
                  ? "EXCELENTE"
                  : REGULAR >= DEF
                  ? "REGULAR"
                  : "DEFICIENTE";
              const isActive = h === horaPico.h;
              return (
                <div
                  key={h}
                  className="group relative flex flex-1 items-end"
                  title={`${fmt(h)} — ${total} registros`}
                >
                  <div
                    className={[
                      "w-full rounded-t-sm transition-all",
                      total > 0 ? BAR_COLOR[pred] : "bg-border",
                      isActive ? "opacity-100" : "opacity-40 group-hover:opacity-70",
                    ].join(" ")}
                    style={{ height: `${Math.max(height, total > 0 ? 8 : 2)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-text-muted">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ── Fila de actividad reciente ───────────────────────────── */
function RecentRow({ record, index }) {
  const votoColor = {
    EXCELENTE:  "text-good",
    REGULAR:    "text-warn",
    DEFICIENTE: "text-bad",
  }[record.voto_general] ?? "text-text-muted";

  const hora = record.hora
    ? new Date(record.hora).toLocaleTimeString("es-PE", {
        hour: "2-digit", minute: "2-digit", hour12: false,
      })
    : "—";

  const tieneProblema = record.problema && record.problema !== "NINGUNO";

  return (
    <div
      className={`grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 py-2.5 text-sm ${
        index !== 0 ? "border-t border-border" : ""
      }`}
    >
      <span className="font-mono text-xs text-text-muted">{record.id_dispositivo}</span>
      <div className="min-w-0">
        <span className="truncate text-text">{record.servicio}</span>
        {tieneProblema && (
          <span className="ml-2 font-mono text-[11px] text-warn">· {record.problema}</span>
        )}
      </div>
      <span className={`font-mono text-xs font-semibold ${votoColor}`}>
        {record.voto_general}
      </span>
      <span className="font-mono text-xs text-text-muted">{hora}</span>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────── */
export function DashboardHome() {
  const { summary, records, loading, error, lastSync } = useDashboard();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="font-mono text-sm text-text-muted animate-pulse">
          Cargando datos del API…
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

  const recent = [...records].reverse().slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-text">Resumen general</h2>
        {lastSync && (
          <span className="font-mono text-xs text-text-muted">
            Sync{" "}
            {lastSync.toLocaleTimeString("es-PE", {
              hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
            })}
          </span>
        )}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="col-span-2 flex flex-col justify-between gap-3 lg:col-span-1">
          <span className="font-mono text-xs uppercase tracking-widest text-text-muted">
            Total registros
          </span>
          <span className="font-display text-5xl font-bold text-accent">
            {summary?.total ?? "—"}
          </span>
          <span className="font-mono text-xs text-text-muted">feedback recibido</span>
        </Card>
        <KpiCard label="Excelente"  value={summary?.excelente}  total={summary?.total} status="good" accent="text-good" />
        <KpiCard label="Regular"    value={summary?.regular}    total={summary?.total} status="warn" accent="text-warn" />
        <KpiCard label="Deficiente" value={summary?.deficiente} total={summary?.total} status="bad"  accent="text-bad"  />
      </div>

      {/* Alerta ejecutiva */}
      <AlertaServicioCritico records={records} />

      {/* Hora pico — Nivel 2 */}
      <HoraPico records={records} />

      {/* Actividad reciente */}
      <Card title="Actividad reciente">
        {recent.length === 0 ? (
          <p className="py-4 text-center font-mono text-xs text-text-muted">
            Sin registros todavía
          </p>
        ) : (
          <div>
            <div className="mb-1 grid grid-cols-[auto_1fr_auto_auto] gap-3 pb-2 font-mono text-xs font-semibold uppercase tracking-widest text-text-muted">
              <span>Disp.</span>
              <span>Servicio</span>
              <span>Voto</span>
              <span>Hora</span>
            </div>
            {recent.map((r, i) => (
              <RecentRow key={r.timestamp ?? i} record={r} index={i} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}