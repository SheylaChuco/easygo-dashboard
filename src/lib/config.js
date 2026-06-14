/**
 * CONFIGURACIÓN DEL API
 * ---------------------
 * Aquí centralizamos la URL del backend (Google Apps Script desplegado
 * como Web App) y los nombres de los endpoints definidos en el
 * expediente técnico (?action=getAll y ?action=summary).
 *
 * Por qué un archivo separado:
 * - Si cambia la URL del despliegue de Apps Script, se edita en un
 *   solo lugar.
 * - Más adelante, el módulo de Settings podrá sobreescribir esta URL
 *   (por ejemplo, guardándola en localStorage) sin tocar el resto
 *   del código.
 */

// ⚠️ TODO: reemplazar por la URL real de tu Google Apps Script (.../exec)
// Ejemplo: "https://script.google.com/macros/s/AKfycb.../exec"
export const API_BASE_URL = import.meta.env.VITE_API_URL;

// Endpoints según el expediente técnico (sección 6 - Lógica del API)
export const ENDPOINTS = {
  // GET ?action=getAll -> devuelve todos los registros de feedback
  getAll: `${API_BASE_URL}?action=getAll`,
  // GET ?action=summary -> devuelve los KPIs agregados
  summary: `${API_BASE_URL}?action=summary`,
};

// Intervalo de refresco automático del dashboard (en milisegundos)
// 30000 ms = 30 segundos. Se podrá ajustar desde Settings más adelante.
export const REFRESH_INTERVAL_MS = 30000;
