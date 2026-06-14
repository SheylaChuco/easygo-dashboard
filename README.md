# EasyGo · Feedback IoT Dashboard

Dashboard en tiempo real para visualizar feedback recolectado por dispositivos **ESP32** vía **Google Apps Script + Google Sheets**. Desarrollado como sistema de monitoreo de calidad de servicio para instalaciones de TECSUP.

![Stack](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss)
![Recharts](https://img.shields.io/badge/Recharts-2-22C55E?style=flat-square)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel)

---

## ¿Qué problema resuelve?

Los kioscos de feedback físicos (ESP32) reciben votos de usuarios en tiempo real — **EXCELENTE / REGULAR / DEFICIENTE** — junto con la emoción reportada y el problema detectado. Sin un dashboard centralizado, esos datos quedan enterrados en una hoja de cálculo que nadie revisa.

EasyGo convierte esa hoja de cálculo en un **panel de control operativo**: gerencia ve el resumen ejecutivo, operaciones ve el detalle por servicio, y el sistema alerta automáticamente cuando algo falla.

---

## Demo

> 🔗 **[easygo-dashboard.vercel.app](https://easygo-dashboard-five.vercel.app/)** ← link al deploy

---

## Capturas

| Dashboard | Analytics | Data Table |
|-----------|-----------|------------|
| ![Dashboard](screenshots/dashboard.png) | ![Analytics](screenshots/analytics.png) | ![DataTable](screenshots/datatable.png) |





## Stack técnico

| Capa | Tecnología | Por qué |
|------|-----------|---------|
| UI Framework | React 18 + Vite | HMR rápido, ecosistema maduro |
| Estilos | Tailwind CSS v4 + `@theme` | Tokens de diseño centralizados, zero-runtime |
| Gráficos | Recharts | Composable, liviano, funciona bien con datos dinámicos |
| Routing | React Router v6 | Nested routes + layouts sin boilerplate |
| Estado | Context API + hook custom | Sin Redux: los datos son globales pero simples |
| Backend | Google Apps Script | Serverless, sin infraestructura, conectado directo a Sheets |
| Hardware | ESP32 (Wi-Fi) | Envía POST al script cada vez que hay un voto |
| Deploy | Vercel | CI/CD automático desde GitHub |

---

## Arquitectura

```
ESP32 ──POST──▶ Google Apps Script ──▶ Google Sheets
                       │
                   GET ?action=summary
                   GET ?action=getAll
                       │
              React Dashboard (Vercel)
                       │
          ┌────────────┴────────────┐
          │     DashboardContext    │  ← un solo fetch compartido
          │   (useDashboardData)    │
          └────┬──────┬──────┬─────┘
               │      │      │
          Home │  Analytics  │ DataTable / IotStatus / Settings
```

**Decisión clave — Context API sobre múltiples fetches:**
En lugar de que cada página llame al API por separado, un único hook (`useDashboardData`) centraliza el estado y lo expone vía Context. Resultado: un solo intervalo de refresco automático, un solo estado de error, y el botón "Actualizar" del Topbar afecta a toda la app.

---

## Módulos

### Dashboard Home
Vista ejecutiva. Muestra los 4 KPIs principales (total, EXCELENTE, REGULAR, DEFICIENTE) con barras de progreso, una **alerta automática** que aparece cuando un servicio supera cierto umbral de calificaciones negativas, y un **sparkline de 24 horas** que identifica la franja horaria con mayor actividad.

### Analytics
Vista de operaciones. Incluye:
- Donut de distribución global de votos
- Barras agrupadas de votos por servicio
- Distribución de emociones reportadas
- **Heat-map de problemas por servicio** — muestra qué problemas se concentran en cada área con intensidad de color proporcional a la frecuencia
- **Matriz emoción × voto** — detecta inconsistencias (ej. usuario INSATISFECHO que votó EXCELENTE), útil para identificar problemas con el dispositivo o el flujo de votación
- **Tendencia por día** — evolución temporal de los tres tipos de voto
- **Feedback por hora** — barras apiladas que muestran volumen y calidad por franja horaria

### Data Table
Tabla completa de registros con búsqueda libre y filtro por tipo de voto. Columnas: dispositivo, servicio, voto, emoción, problema, ubicación, fecha y hora.

### Estado IoT
Una card por dispositivo ESP32 detectado automáticamente en los datos. Muestra estado de conexión (activo / inactivo reciente / sin señal) basado en el timestamp del último registro, total de registros enviados, último servicio evaluado y última señal recibida.

### Configuración
Permite editar desde la UI la URL del API (Google Apps Script) y el intervalo de refresco automático. Los valores se persisten en `localStorage` y se aplican al recargar la página.

---

## Diseño

Paleta tipo **panel de control industrial**, definida con tokens en `@theme` de Tailwind v4:

| Token | Color | Uso |
|-------|-------|-----|
| `bg` | `#14181D` | Fondo general |
| `surface` / `surface-2` | `#1C2128` / `#232932` | Tarjetas, sidebar |
| `accent` | `#FF9F45` | Marca EasyGo |
| `good` / `warn` / `bad` | `#3FB950` / `#E3B341` / `#F85149` | EXCELENTE / REGULAR / DEFICIENTE |

Tipografías: **Space Grotesk** (títulos), **Inter** (cuerpo), **JetBrains Mono** (IDs, timestamps, datos).

El `StatusLed` — un indicador circular con efecto `animate-ping` — funciona como elemento de firma visual: aparece en el Topbar (estado del sistema), en el Sidebar (último dispositivo activo) y en la vista IoT (estado por dispositivo).

---

## Cómo correrlo localmente

```bash
# Clonar
git clone https://github.com/TU_USUARIO/easygo-dashboard.git
cd easygo-dashboard

# Instalar dependencias
npm install

# Correr en desarrollo
npm run dev
# → http://localhost:5173
```

Para conectar tu propio backend, edita `src/lib/config.js`:

```js
export const API_BASE_URL = "https://script.google.com/macros/s/TU_SCRIPT_ID/exec";
```

---

## Estructura del proyecto

```
src/
├── context/
│   └── DashboardContext.jsx   # Estado global compartido (un solo fetch)
├── hooks/
│   └── useDashboardData.js    # Lógica de fetch, polling y error handling
├── layouts/
│   └── DashboardLayout.jsx    # Sidebar + Topbar + <Outlet />
├── components/
│   ├── layout/
│   │   ├── Sidebar.jsx        # Navegación + estado IoT en pie
│   │   └── Topbar.jsx         # Título, StatusLed, botón Actualizar
│   └── ui/
│       ├── Card.jsx           # Contenedor reutilizable
│       └── StatusLed.jsx      # Indicador tipo luz piloto
├── pages/
│   ├── DashboardHome.jsx      # KPIs + alerta + hora pico
│   ├── Analytics.jsx          # 7 visualizaciones de datos
│   ├── DataTable.jsx          # Tabla filtrable
│   ├── IotStatus.jsx          # Estado de dispositivos
│   └── Settings.jsx           # Configuración vía localStorage
└── lib/
    ├── config.js              # URL del API y endpoints
    └── navigation.js          # Items del menú (fuente única)
```

---

## Lo que aprendí / decisiones no obvias

**El formato de horas de Google Sheets.** El campo `hora` llega como `1899-12-31T01:05:44.000Z` — Google Sheets serializa los valores de tipo hora usando la fecha base del sistema OLE Automation (1899-12-30). La solución fue usar `getHours()` en lugar de `getUTCHours()` para evitar el desplazamiento de zona horaria.

**Un Context sobre múltiples hooks.** La primera versión tenía cada página con su propio `useDashboardData()`, lo que generaba fetches paralelos e independientes. Centralizar con Context redujo las llamadas al API de N (una por página visible) a 1, y permitió que el botón Actualizar del Topbar funcione globalmente.

**`@theme` de Tailwind v4 sobre variables CSS manuales.** Definir los tokens en `@theme` los hace disponibles como clases de utilidad (`bg-good`, `text-accent`) sin necesidad de configuración adicional, manteniendo consistencia entre los componentes React y los SVGs/estilos inline.

---

## Autor

Desarrollado por **Sheyla Chuco** · [LinkedIn](https://linkedin.com/in/tu-perfil) 