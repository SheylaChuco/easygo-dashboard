import { useState } from "react";
import { Save, RotateCcw, CheckCircle } from "lucide-react";
import { API_BASE_URL, REFRESH_INTERVAL_MS } from "@/lib/config";
import { Card } from "@/components/ui/Card";

/**
 * Settings (sección 4.5 del expediente técnico)
 * -----------------------------------------------
 * Permite editar desde la UI:
 *   - API_BASE_URL      → guardado en localStorage como "easygo_api_url"
 *   - REFRESH_INTERVAL_MS → guardado en localStorage como "easygo_refresh_interval"
 *
 * El hook useDashboardData lee esos valores de localStorage en cada
 * montaje, así que basta con recargar la página para que surtan efecto.
 *
 * Los valores por defecto vienen de src/lib/config.js y se usan como
 * fallback si localStorage está vacío.
 */

const LS_URL_KEY      = "easygo_api_url";
const LS_INTERVAL_KEY = "easygo_refresh_interval";

function readLS(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch (_) {
    return fallback;
  }
}

const INTERVAL_OPTIONS = [
  { label: "10 s",  value: 10000  },
  { label: "30 s",  value: 30000  },
  { label: "1 min", value: 60000  },
  { label: "5 min", value: 300000 },
];

export function Settings() {
  const [apiUrl, setApiUrl] = useState(
    () => readLS(LS_URL_KEY, API_BASE_URL)
  );
  const [interval, setInterval] = useState(
    () => parseInt(readLS(LS_INTERVAL_KEY, String(REFRESH_INTERVAL_MS)), 10)
  );
  const [saved, setSaved] = useState(false);

  function handleSave() {
    try {
      localStorage.setItem(LS_URL_KEY,      apiUrl);
      localStorage.setItem(LS_INTERVAL_KEY, String(interval));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (_) {
      alert("No se pudo guardar en localStorage.");
    }
  }

  function handleReset() {
    setApiUrl(API_BASE_URL);
    setInterval(REFRESH_INTERVAL_MS);
    try {
      localStorage.removeItem(LS_URL_KEY);
      localStorage.removeItem(LS_INTERVAL_KEY);
    } catch (_) {}
    setSaved(false);
  }

  const isDirty =
    apiUrl !== readLS(LS_URL_KEY, API_BASE_URL) ||
    interval !== parseInt(readLS(LS_INTERVAL_KEY, String(REFRESH_INTERVAL_MS)), 10);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* URL del API */}
      <Card title="URL del API">
        <div className="space-y-3">
          <p className="text-sm text-text-muted">
            URL base del Google Apps Script desplegado como Web App. Los
            endpoints <code className="font-mono text-xs text-accent">?action=getAll</code> y{" "}
            <code className="font-mono text-xs text-accent">?action=summary</code> se
            construyen automáticamente sobre esta URL.
          </p>
          <input
            type="url"
            value={apiUrl}
            onChange={(e) => { setApiUrl(e.target.value); setSaved(false); }}
            placeholder="https://script.google.com/macros/s/…/exec"
            className="w-full rounded-lg border border-border bg-surface-2 px-4 py-3 font-mono text-xs text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
            spellCheck={false}
          />
          <p className="font-mono text-[11px] text-text-muted">
            Valor por defecto (config.js):{" "}
            <span className="text-text">{API_BASE_URL}</span>
          </p>
        </div>
      </Card>

      {/* Intervalo de refresco */}
      <Card title="Intervalo de refresco automático">
        <div className="space-y-3">
          <p className="text-sm text-text-muted">
            Frecuencia con la que el dashboard consulta el API en segundo
            plano. Un valor más bajo da datos más frescos pero genera más
            tráfico hacia Google Apps Script.
          </p>
          <div className="flex flex-wrap gap-2">
            {INTERVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { setInterval(opt.value); setSaved(false); }}
                className={[
                  "rounded-lg border px-4 py-2.5 font-mono text-sm transition-colors",
                  interval === opt.value
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border bg-surface text-text-muted hover:border-text-muted hover:text-text",
                ].join(" ")}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="font-mono text-[11px] text-text-muted">
            Valor seleccionado: <span className="text-text">{interval / 1000} s</span>
            {" · "}
            Por defecto: <span className="text-text">{REFRESH_INTERVAL_MS / 1000} s</span>
          </p>
        </div>
      </Card>

      {/* Información del sistema */}
      <Card title="Información del sistema">
        <dl className="space-y-2">
          {[
            { label: "Versión", value: "EasyGo Feedback IoT v1.0" },
            { label: "Backend", value: "Google Apps Script + Google Sheets" },
            { label: "Dispositivos", value: "ESP32 (vía Wi-Fi)" },
            { label: "Almacenamiento", value: "localStorage (configuración)" },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between gap-4 py-1.5 border-b border-border/50 last:border-0">
              <dt className="font-mono text-xs uppercase tracking-widest text-text-muted">{label}</dt>
              <dd className="font-mono text-xs text-text">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {/* Acciones */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text-muted transition-colors hover:border-bad hover:text-bad"
        >
          <RotateCcw size={14} strokeWidth={1.75} />
          Restablecer por defecto
        </button>

        <button
          type="button"
          onClick={handleSave}
          className={[
            "flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors",
            saved
              ? "border border-good/30 bg-good/10 text-good"
              : "bg-accent text-bg hover:bg-accent/90",
          ].join(" ")}
        >
          {saved ? (
            <>
              <CheckCircle size={14} strokeWidth={1.75} />
              Guardado — recarga para aplicar
            </>
          ) : (
            <>
              <Save size={14} strokeWidth={1.75} />
              Guardar cambios
            </>
          )}
        </button>
      </div>
    </div>
  );
}