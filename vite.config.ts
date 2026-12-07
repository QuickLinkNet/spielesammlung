import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative Basis: die App läuft unter /apps/spiele/ genauso wie in jedem anderen Ordner.
// Routing per HashRouter → der Server braucht keine Rewrites fürs Frontend.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // three.js (nur Wunderinsel) als eigenes Paket: ändert sich das Spiel, bleibt die große 3D-Bibliothek im Cache.
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\/]three[\/]/ }] } } },
    // three ist ~520 kB, wird aber nur beim Öffnen der Insel bzw. im Leerlauf geladen.
    chunkSizeWarningLimit: 600,
  },
  server: {
    host: true,
    port: 5180,
    // Lokal: PHP-API läuft über "npm run api" auf Port 8096.
    proxy: { '/api': 'http://127.0.0.1:8096' },
  },
})
