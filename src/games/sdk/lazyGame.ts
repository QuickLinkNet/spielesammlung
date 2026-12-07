import { lazy } from 'react'
import type { ComponentType } from 'react'
import { importFresh } from '../../core/chunks'
import type { GameProps } from './types'

type Loader = () => Promise<{ default: ComponentType<GameProps> }>

/**
 * Spiel als eigenes Paket: wird beim Öffnen geladen (mit Rettung nach einem Deploy)
 * und kann vorab im Leerlauf geholt werden (preload – Fehler dabei sind egal).
 */
export function lazyGame(loader: Loader) {
  return {
    component: lazy(() => importFresh(loader)),
    preload: () => loader().then(() => undefined, () => undefined),
  }
}
