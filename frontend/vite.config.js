import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Reenvía las peticiones del navegador a la API durante el desarrollo.
      '/api': 'http://127.0.0.1:5000',
    },
  },
})
