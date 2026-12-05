import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative Basis: die App läuft unter /apps/Spiele/ genauso wie lokal.
// Routing läuft über HashRouter, daher braucht der Server keine Rewrites.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true, port: 5180 },
})
