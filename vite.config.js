import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  // Tailwind v4 se integra como plugin de Vite (ya no se necesita postcss.config.js)
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Alias "@" -> "src" para imports limpios, ej: import { Sidebar } from "@/components/layout/Sidebar"
      '@': path.resolve(__dirname, './src'),
    },
  },
})
