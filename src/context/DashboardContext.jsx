import { createContext, useContext } from "react";
import { useDashboardData } from "@/hooks/useDashboardData";

/**
 * DashboardContext
 * ----------------
 * Comparte una sola instancia de useDashboardData entre el Topbar
 * y todas las páginas. Sin esto, cada componente que llame al hook
 * haría su propio fetch independiente.
 *
 * Uso:
 *   1. Envuelve DashboardLayout con <DashboardProvider>
 *   2. En cualquier componente hijo: const { summary, records, ... } = useDashboard()
 */

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const data = useDashboardData();
  return (
    <DashboardContext.Provider value={data}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard debe usarse dentro de <DashboardProvider>");
  return ctx;
}