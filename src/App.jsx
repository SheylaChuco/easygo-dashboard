import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DashboardHome } from "@/pages/DashboardHome";
import { Analytics } from "@/pages/Analytics";
import { DataTable } from "@/pages/DataTable";
import { IotStatus } from "@/pages/IotStatus";
import { Settings } from "@/pages/Settings";

/**
 * App
 * ---
 * Define el árbol de rutas del dashboard. Todas las páginas comparten
 * el mismo DashboardLayout (Sidebar + Topbar), tal como se especifica
 * en la sección 7 (Diseño UX/UI) del expediente técnico.
 *
 * Las rutas corresponden 1 a 1 con los módulos de la sección 4:
 *   "/"              -> 4.1 Dashboard (Home)
 *   "/analytics"     -> 4.2 Analytics
 *   "/datos"         -> 4.3 Data Table
 *   "/iot-status"    -> 4.4 IoT Status
 *   "/configuracion" -> 4.5 Settings
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/datos" element={<DataTable />} />
          <Route path="/iot-status" element={<IotStatus />} />
          <Route path="/configuracion" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
