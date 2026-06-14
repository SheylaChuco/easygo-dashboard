import { LayoutDashboard, BarChart3, Table2, Radio, Settings } from "lucide-react";

/**
 * NAV_ITEMS
 * ---------
 * Lista única de módulos del dashboard (sección 4 del expediente técnico).
 * Sirve como fuente de verdad tanto para el Sidebar (links + iconos) como
 * para el Topbar (título y descripción de la página activa).
 *
 * Mantenerlo en un solo archivo evita que Sidebar y Topbar se desincronicen
 * cuando se agregue/quite un módulo.
 *
 * isProd: en producción (Vercel) se oculta Settings para que visitantes
 * del portfolio no puedan modificar la URL del API ni romper el demo.
 * En desarrollo local (npm run dev) Settings sigue visible con normalidad.
 */
const isProd = import.meta.env.PROD;

export const NAV_ITEMS = [
  {
    path: "/",
    label: "Dashboard",
    description: "KPIs generales y resumen del sistema",
    icon: LayoutDashboard,
  },
  {
    path: "/analytics",
    label: "Analytics",
    description: "Gráficos de distribución y tendencias",
    icon: BarChart3,
  },
  {
    path: "/datos",
    label: "Data Table",
    description: "Registros de feedback recibidos",
    icon: Table2,
  },
  {
    path: "/iot-status",
    label: "Estado IoT",
    description: "Conexión y salud de los dispositivos ESP32",
    icon: Radio,
  },
  ...(!isProd
    ? [
        {
          path: "/configuracion",
          label: "Configuración",
          description: "URL del API, refresco y preferencias visuales",
          icon: Settings,
        },
      ]
    : []),
];