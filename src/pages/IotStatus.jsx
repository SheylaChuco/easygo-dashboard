import { useMemo } from "react";
import { useDashboard } from "@/context/DashboardContext";
import { Card } from "@/components/ui/Card";
import { StatusLed } from "@/components/ui/StatusLed";

/**
 * IotStatus (sección 4.4 del expediente técnico)
 * -------------------------------------------------
 * Estado de conexión de los ESP32 derivado de ?action=getAll.
 *
 * Lógica de estado por dispositivo:
 *   - "good"  → último registro hace < 10 min
 *   - "warn"  → último registro hace 10–60 min
 *   - "bad"   → último registro hace > 60 min o sin registros hoy
 *
 * Estado del API:
 *   - "good"  → último fetch exitoso
 *   - "bad"   → hay error en el hook
 */

const MS_10_MIN  = 10 * 60 * 1000;
const MS_60_MIN  = 60 * 60 * 1000;

function deviceStatus(lastTimestamp) {
  if (!lastTimestamp) return "bad";
  const delta = Date.now() - new Date(lastTimestamp).getTime();
  if (delta < MS_10_MIN)  return "good";
  if (delta < MS_60_MIN)  return "warn";
  return "bad";
}

function statusLabel(status) {
  return { good: "Activo", warn: "Inactivo reciente", bad: "Sin señal" }[status] ?? "—";
}

function formatTimestamp(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("es-PE", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false,
    });
  } catch (_) { return iso; }
}

function DeviceCard({ deviceId, records }) {
  const lastRecord = useMemo(() =>
    records
      .filter((r) => r.id_dispositivo === deviceId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0]
  , [records, deviceId]);

  const status = deviceStatus(lastRecord?.timestamp);
  const totalRecords = records.filter((r) => r.id_dispositivo === deviceId).length;

  return (
    <Card className="flex flex-col gap-4">
      {/* Encabezado del dispositivo */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <StatusLed status={status} pulse={status === "good"} />
          <span className="font-display text-base font-semibold text-text">{deviceId}</span>
        </div>
        <span
          className={[
            "rounded-full border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider",
            status === "good"  && "border-good/30 bg-good/10 text-good",
            status === "warn"  && "border-warn/30 bg-warn/10 text-warn",
            status === "bad"   && "border-bad/30  bg-bad/10  text-bad",
          ].filter(Boolean).join(" ")}
        >
          {statusLabel(status)}
        </span>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-surface-2 px-3 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
            Total registros
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-text">{totalRecords}</p>
        </div>
        <div className="rounded-lg bg-surface-2 px-3 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
            Último servicio
          </p>
          <p className="mt-1 truncate font-medium text-text">
            {lastRecord?.servicio ?? "—"}
          </p>
        </div>
      </div>

      {/* Último timestamp */}
      <div className="rounded-lg border border-border px-3 py-2.5">
        <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
          Última señal recibida
        </p>
        <p className="mt-1 font-mono text-xs text-text">
          {formatTimestamp(lastRecord?.timestamp)}
        </p>
      </div>

      {/* Último voto */}
      {lastRecord && (
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <span>Último voto:</span>
          <span
            className={[
              "font-mono font-semibold",
              lastRecord.voto_general === "EXCELENTE" && "text-good",
              lastRecord.voto_general === "REGULAR"   && "text-warn",
              lastRecord.voto_general === "DEFICIENTE"&& "text-bad",
            ].filter(Boolean).join(" ")}
          >
            {lastRecord.voto_general}
          </span>
          <span>·</span>
          <span>{lastRecord.emocion}</span>
        </div>
      )}
    </Card>
  );
}

export function IotStatus() {
  const { records, loading, error, lastSync } = useDashboard();

  const deviceIds = useMemo(() => {
    return [...new Set(records.map((r) => r.id_dispositivo))].sort();
  }, [records]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="font-mono text-sm text-text-muted animate-pulse">
          Verificando estado IoT…
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Estado del API */}
      <Card title="Estado del API">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <StatusLed status={error ? "bad" : "good"} />
            <div>
              <p className="text-sm font-medium text-text">
                Google Apps Script
              </p>
              <p className="font-mono text-xs text-text-muted">
                {error ? `Error: ${error}` : "Disponible · respondiendo correctamente"}
              </p>
            </div>
          </div>
          {lastSync && (
            <div className="ml-auto text-right">
              <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
                Última sync
              </p>
              <p className="font-mono text-xs text-text">
                {formatTimestamp(lastSync.toISOString())}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Dispositivos */}
      <div>
        <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-widest text-text-muted">
          Dispositivos detectados ({deviceIds.length})
        </h2>
        {deviceIds.length === 0 ? (
          <div className="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-border">
            <p className="font-mono text-xs text-text-muted">
              Sin dispositivos registrados todavía
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {deviceIds.map((id) => (
              <DeviceCard key={id} deviceId={id} records={records} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}