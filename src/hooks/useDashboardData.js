import { useState, useEffect, useCallback, useRef } from "react";
import { ENDPOINTS, REFRESH_INTERVAL_MS } from "@/lib/config";

/**
 * useDashboardData
 * ----------------
 * Hook central del dashboard. Fetcha los dos endpoints del API:
 *   - ENDPOINTS.summary  → KPIs agregados (total, excelente, regular, deficiente)
 *   - ENDPOINTS.getAll   → Todos los registros de feedback
 *
 * Devuelve:
 *   summary       {object|null}   Datos de ?action=summary
 *   records       {array}         Datos de ?action=getAll
 *   loading       {boolean}       true durante el primer fetch
 *   refreshing    {boolean}       true durante refrescos subsiguientes
 *   error         {string|null}   Mensaje de error si algo falla
 *   lastSync      {Date|null}     Timestamp del último fetch exitoso
 *   refresh       {function}      Forzar refresco manual
 *
 * El intervalo de refresco automático se toma de REFRESH_INTERVAL_MS
 * (config.js) pero puede sobreescribirse via localStorage si Settings
 * lo modifica (ver getEffectiveInterval).
 */

function getEffectiveInterval() {
  try {
    const stored = localStorage.getItem("easygo_refresh_interval");
    const parsed = parseInt(stored, 10);
    if (!isNaN(parsed) && parsed >= 5000) return parsed;
  } catch (_) {}
  return REFRESH_INTERVAL_MS;
}

export function useDashboardData() {
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  // Ref para saber si es el primer fetch (loading) o un refresco (refreshing)
  const hasFetchedOnce = useRef(false);

  const fetchData = useCallback(async () => {
    if (hasFetchedOnce.current) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [summaryRes, getAllRes] = await Promise.all([
        fetch(ENDPOINTS.summary),
        fetch(ENDPOINTS.getAll),
      ]);

      if (!summaryRes.ok) throw new Error(`summary: HTTP ${summaryRes.status}`);
      if (!getAllRes.ok) throw new Error(`getAll: HTTP ${getAllRes.status}`);

      const summaryData = await summaryRes.json();
      const getAllData = await getAllRes.json();

      setSummary(summaryData);
      setRecords(getAllData.data ?? []);
      setLastSync(new Date());
      hasFetchedOnce.current = true;
    } catch (err) {
      setError(err.message ?? "Error al conectar con el API");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch inicial + intervalo de refresco automático
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, getEffectiveInterval());
    return () => clearInterval(interval);
  }, [fetchData]);

  return { summary, records, loading, refreshing, error, lastSync, refresh: fetchData };
}