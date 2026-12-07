import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './app/App'
import { initInstall } from './core/install'
import { initFreshness } from './core/freshness'
import { initChunkRecovery } from './core/chunks'

initInstall()
initFreshness()
initChunkRecovery()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
