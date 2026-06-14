import { useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line,
} from "recharts";
import { useDashboard } from "@/context/DashboardContext";
import { Card } from "@/components/ui/Card";
import { StatusLed } from "@/components/ui/StatusLed";

/**
 * Analytics (sección 4.2 del expediente técnico)
 * -----------------------------------------------
 * Gráficos derivados de ?action=getAll:
 *   1. Donut         — distribución global de votos
 *   2. Barras        — distribución de emociones
 *   3. Barras agrup. — votos por servicio
 *   4. Ranking       — problemas por servicio (heat-map)      [Nivel 1]
 *   5. Matriz        — cruce emoción × voto                   [Nivel 1]
 *   6. Línea         — tendencia de votos por día             [Nivel 2]
 *   7. Barras        — distribución de feedback por hora      [Nivel 2]
 */

const COLORS = {
  EXCELENTE:    "var(--color-good)",
  REGULAR:      "var(--color-warn)",
  DEFICIENTE:   "var(--color-bad)",
  SATISFECHO:   "var(--color-good)",
  NEUTRAL:      "var(--color-warn)",
  INSATISFECHO: "var(--color-bad)",
};
const FALLBACK_COLOR = "var(--color-text-muted)";
const VOTOS = ["EXCELENTE", "REGULAR", "DEFICIENTE"];
const EMOCIONES_ORDEN = ["SATISFECHO", "NEUTRAL", "INSATISFECHO"];

/* ── Tooltip compartido ───────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 shadow-lg">
      {label && <p className="mb-1 font-mono text-xs text-text-muted">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="font-mono text-sm" style={{ color: p.color ?? p.fill }}>
          {p.name}: <span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

/* ── 1. Donut: distribución global ────────────────────────── */
function VotosDonut({ summary }) {
  const data = useMemo(() => [
    { name: "EXCELENTE",  value: summary?.excelente  ?? 0 },
    { name: "REGULAR",    value: summary?.regular    ?? 0 },
    { name: "DEFICIENTE", value: summary?.deficiente ?? 0 },
  ], [summary]);

  return (
    <Card title="Distribución global de votos">
      <div className="flex items-center gap-6">
        <ResponsiveContainer width="50%" height={180}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={78}
              paddingAngle={3} dataKey="value" strokeWidth={0}>
              {data.map((e) => <Cell key={e.name} fill={COLORS[e.name] ?? FALLBACK_COLOR} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <ul className="space-y-3">
          {data.map((e) => (
            <li key={e.name} className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: COLORS[e.name] ?? FALLBACK_COLOR }} />
              <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
                {e.name}
              </span>
              <span className="ml-auto pl-4 font-display text-base font-bold text-text">
                {e.value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/* ── 2. Barras: distribución de emociones ─────────────────── */
function Emociones({ records }) {
  const data = useMemo(() => {
    const map = {};
    records.forEach(({ emocion }) => {
      if (!emocion) return;
      map[emocion] = (map[emocion] ?? 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [records]);

  if (!data.length) return null;

  return (
    <Card title="Distribución de emociones">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical" barCategoryGap="25%">
          <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={90}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--color-surface-2)" }} />
          <Bar dataKey="value" name="registros" radius={[0, 4, 4, 0]}>
            {data.map((e) => <Cell key={e.name} fill={COLORS[e.name] ?? "var(--color-accent)"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

/* ── 3. Barras agrupadas: votos por servicio ──────────────── */
function VotosPorServicio({ records }) {
  const data = useMemo(() => {
    const map = {};
    records.forEach(({ servicio, voto_general }) => {
      if (!map[servicio]) map[servicio] = { servicio, EXCELENTE: 0, REGULAR: 0, DEFICIENTE: 0 };
      if (voto_general in map[servicio]) map[servicio][voto_general]++;
    });
    return Object.values(map);
  }, [records]);

  if (!data.length) return null;

  return (
    <Card title="Votos por servicio">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis dataKey="servicio" axisLine={false} tickLine={false}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={24}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--color-surface-2)" }} />
          <Legend formatter={(v) =>
            <span className="font-mono text-xs uppercase text-text-muted">{v}</span>} />
          <Bar dataKey="EXCELENTE"  fill={COLORS.EXCELENTE}  radius={[4,4,0,0]} />
          <Bar dataKey="REGULAR"    fill={COLORS.REGULAR}    radius={[4,4,0,0]} />
          <Bar dataKey="DEFICIENTE" fill={COLORS.DEFICIENTE} radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

/* ── 4. Ranking de problemas por servicio [Nivel 1] ───────── */
function RankingProblemas({ records }) {
  const { problemas, servicios } = useMemo(() => {
    const matrix = {};
    records.forEach(({ servicio, problema }) => {
      if (!problema || problema === "NINGUNO") return;
      if (!matrix[problema]) matrix[problema] = {};
      matrix[problema][servicio] = (matrix[problema][servicio] ?? 0) + 1;
    });
    const servicios = [...new Set(records.map((r) => r.servicio))].sort();
    const problemas = Object.entries(matrix)
      .map(([nombre, counts]) => ({
        nombre,
        total: Object.values(counts).reduce((s, n) => s + n, 0),
        counts,
      }))
      .sort((a, b) => b.total - a.total);
    return { problemas, servicios };
  }, [records]);

  if (!problemas.length) {
    return (
      <Card title="Problemas reportados por servicio">
        <p className="py-6 text-center font-mono text-xs text-text-muted">
          Sin problemas reportados en los registros actuales
        </p>
      </Card>
    );
  }

  const maxCount = Math.max(...problemas.flatMap((p) => Object.values(p.counts)));

  return (
    <Card title="Problemas reportados por servicio">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 pr-4 text-left font-mono text-xs uppercase tracking-widest text-text-muted">Problema</th>
              {servicios.map((s) => (
                <th key={s} className="pb-3 pr-3 text-center font-mono text-xs uppercase tracking-widest text-text-muted last:pr-0">{s}</th>
              ))}
              <th className="pb-3 text-right font-mono text-xs uppercase tracking-widest text-text-muted">Total</th>
            </tr>
          </thead>
          <tbody>
            {problemas.map((p, i) => (
              <tr key={p.nombre} className={`border-b border-border/50 ${i % 2 === 0 ? "" : "bg-surface-2/30"}`}>
                <td className="py-2.5 pr-4 font-medium text-text">{p.nombre}</td>
                {servicios.map((s) => {
                  const count = p.counts[s] ?? 0;
                  const opacity = count > 0 ? Math.round(15 + (count / maxCount) * 65) : 0;
                  return (
                    <td key={s} className="py-2.5 pr-3 text-center last:pr-0">
                      {count > 0 ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs font-bold text-bad"
                          style={{ background: `rgba(248,81,73,${opacity / 100})` }}>
                          {count}
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-border">—</span>
                      )}
                    </td>
                  );
                })}
                <td className="py-2.5 text-right font-mono text-xs font-bold text-text-muted">{p.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-mono text-[11px] text-text-muted">
        Color más intenso = mayor frecuencia relativa del problema en ese servicio
      </p>
    </Card>
  );
}

/* ── 5. Matriz emoción × voto [Nivel 1] ──────────────────── */
function MatrizEmocionVoto({ records }) {
  const matrix = useMemo(() => {
    const m = {};
    EMOCIONES_ORDEN.forEach((e) => { m[e] = {}; VOTOS.forEach((v) => { m[e][v] = 0; }); });
    records.forEach(({ emocion, voto_general }) => {
      if (m[emocion] && voto_general in m[emocion]) m[emocion][voto_general]++;
    });
    return m;
  }, [records]);

  const DIAGONAL = { SATISFECHO: "EXCELENTE", NEUTRAL: "REGULAR", INSATISFECHO: "DEFICIENTE" };
  if (!records.length) return null;

  return (
    <Card title="Cruce emoción × voto">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 pr-4 text-left font-mono text-xs uppercase tracking-widest text-text-muted">Emoción \ Voto</th>
              {VOTOS.map((v) => (
                <th key={v} className="pb-3 px-3 text-center font-mono text-xs uppercase tracking-widest"
                  style={{ color: COLORS[v] }}>{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EMOCIONES_ORDEN.map((emocion) => (
              <tr key={emocion} className="border-b border-border/50">
                <td className="py-3 pr-4 font-mono text-xs uppercase tracking-wider"
                  style={{ color: COLORS[emocion] ?? "var(--color-text-muted)" }}>{emocion}</td>
                {VOTOS.map((voto) => {
                  const count = matrix[emocion]?.[voto] ?? 0;
                  const esDiagonal = DIAGONAL[emocion] === voto;
                  return (
                    <td key={voto} className="py-3 px-3 text-center">
                      {count > 0 ? (
                        <span className={[
                          "inline-flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-bold",
                          esDiagonal ? "bg-good/10 text-good" : "bg-warn/10 text-warn",
                        ].join(" ")}>
                          {count}
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-border">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center gap-4 font-mono text-[11px] text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-sm bg-good/40" />Combinación esperada
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-sm bg-warn/40" />Inconsistencia — revisar
        </span>
      </div>
    </Card>
  );
}

/* ── 6. Tendencia de votos por día [Nivel 2] ──────────────── */
/**
 * Agrupa registros por fecha (campo `fecha`, formato ISO) y cuenta
 * cuántos EXCELENTE / REGULAR / DEFICIENTE hubo cada día.
 * Usa un gráfico de líneas para mostrar la evolución temporal.
 *
 * Valor: permite identificar si la calidad del servicio mejora o
 * empeora con el tiempo, y detectar días con picos de quejas.
 */
function TendenciaPorDia({ records }) {
  const data = useMemo(() => {
    const map = {};
    records.forEach(({ fecha, voto_general }) => {
      if (!fecha) return;
      const dia = fecha.slice(0, 10); // "YYYY-MM-DD"
      if (!map[dia]) map[dia] = { dia, EXCELENTE: 0, REGULAR: 0, DEFICIENTE: 0 };
      if (voto_general in map[dia]) map[dia][voto_general]++;
    });
    return Object.values(map).sort((a, b) => a.dia.localeCompare(b.dia));
  }, [records]);

  if (data.length < 2) return null; // con un solo día no hay tendencia

  // Formatea "YYYY-MM-DD" → "DD/MM"
  const fmtDia = (d) => {
    const [y, m, day] = d.split("-");
    return `${day}/${m}`;
  };

  return (
    <Card title="Tendencia de votos por día">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis dataKey="dia" tickFormatter={fmtDia} axisLine={false} tickLine={false}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={24}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <Tooltip
            content={<CustomTooltip />}
            labelFormatter={fmtDia}
          />
          <Legend formatter={(v) =>
            <span className="font-mono text-xs uppercase text-text-muted">{v}</span>} />
          <Line type="monotone" dataKey="EXCELENTE"  stroke={COLORS.EXCELENTE}
            strokeWidth={2} dot={{ r: 3, fill: COLORS.EXCELENTE }} activeDot={{ r: 5 }} />
          <Line type="monotone" dataKey="REGULAR"    stroke={COLORS.REGULAR}
            strokeWidth={2} dot={{ r: 3, fill: COLORS.REGULAR }}    activeDot={{ r: 5 }} />
          <Line type="monotone" dataKey="DEFICIENTE" stroke={COLORS.DEFICIENTE}
            strokeWidth={2} dot={{ r: 3, fill: COLORS.DEFICIENTE }} activeDot={{ r: 5 }} strokeDasharray="4 2" />
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-2 font-mono text-[11px] text-text-muted">
        DEFICIENTE en línea punteada para distinguirlo visualmente del resto
      </p>
    </Card>
  );
}

/* ── 7. Distribución por hora del día [Nivel 2] ───────────── */
/**
 * Extrae la hora del campo `hora` (base 1899-12-31 de Google Sheets,
 * usar getUTCHours) y muestra cuántos registros llegaron por hora.
 * Cada barra se colorea según el voto predominante en esa franja.
 *
 * Valor: identifica las franjas horarias de mayor actividad y si
 * en esas franjas el feedback tiende a ser positivo o negativo,
 * útil para ajustar staffing o atención en horas críticas.
 */
function FeedbackPorHora({ records }) {
  const data = useMemo(() => {
    const map = {};
    records.forEach(({ hora, voto_general }) => {
      if (!hora) return;
      try {
        const h = new Date(hora).getHours();
        if (!map[h]) map[h] = { hora: h, EXCELENTE: 0, REGULAR: 0, DEFICIENTE: 0, total: 0 };
        map[h].total++;
        if (voto_general in map[h]) map[h][voto_general]++;
      } catch (_) {}
    });

    // Solo horas con al menos 1 registro, ordenadas
    return Object.values(map).sort((a, b) => a.hora - b.hora).map((d) => ({
      ...d,
      label: `${String(d.hora).padStart(2, "0")}:00`,
    }));
  }, [records]);

  if (!data.length) return null;

  return (
    <Card title="Feedback por hora del día">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis dataKey="label" axisLine={false} tickLine={false}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={24}
            tick={{ fill: "var(--color-text-muted)", fontSize: 11, fontFamily: "var(--font-mono)" }} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--color-surface-2)" }} />
          <Legend formatter={(v) =>
            <span className="font-mono text-xs uppercase text-text-muted">{v}</span>} />
          <Bar dataKey="EXCELENTE"  fill={COLORS.EXCELENTE}  stackId="h" />
          <Bar dataKey="REGULAR"    fill={COLORS.REGULAR}    stackId="h" />
          <Bar dataKey="DEFICIENTE" fill={COLORS.DEFICIENTE} stackId="h" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-2 font-mono text-[11px] text-text-muted">
        Barras apiladas por tipo de voto — la altura total indica volumen de actividad
      </p>
    </Card>
  );
}

/* ── Page ─────────────────────────────────────────────────── */
export function Analytics() {
  const { summary, records, loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="font-mono text-sm text-text-muted animate-pulse">
          Cargando analytics…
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
      {/* Fila 1: donut + emociones */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <VotosDonut summary={summary} />
        <Emociones records={records} />
      </div>

      {/* Fila 2: votos por servicio */}
      <VotosPorServicio records={records} />

      {/* Nivel 1: explotar datos existentes */}
      <RankingProblemas records={records} />
      <MatrizEmocionVoto records={records} />

      {/* Nivel 2: dimensión temporal */}
      <TendenciaPorDia records={records} />
      <FeedbackPorHora records={records} />
    </div>
  );
}
