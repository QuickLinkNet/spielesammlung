import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative Basis: die App läuft unter /apps/spiele/ genauso wie in jedem anderen Ordner.
// Routing per HashRouter → der Server braucht keine Rewrites fürs Frontend.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: true,
    port: 5180,
    // Lokal: PHP-API läuft über "npm run api" auf Port 8096.
    proxy: { '/api': 'http://127.0.0.1:8096' },
  },
})
