import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative Basis: die App läuft unter /apps/spiele/ genauso wie in jedem anderen Ordner.
// Routing per HashRouter → der Server braucht keine Rewrites fürs Frontend.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // three.js (Wunderinsel, Wirbelwesen) als eigenes Paket: ändert sich ein Spiel, bleibt die große 3D-Bibliothek im Cache.
    // Lader (z. B. GLTFLoader für 3D-Modelle) nicht hinein – die werden nur bei Bedarf nachgeladen.
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\/]three[\/](?!examples[\/]jsm[\/]loaders)/ }] } } },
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
