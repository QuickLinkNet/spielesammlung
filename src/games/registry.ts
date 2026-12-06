import { lazy } from 'react'
import type { GameCategory, GameDefinition } from './sdk/types'

/**
 * Zentrale Spiele-Liste. Neues Spiel:
 * 1. Ordner src/games/<id>/ mit einer Komponente (default export), die GameProps annimmt
 * 2. Eintrag hier mit status 'ready' und component: lazy(() => import('./<id>/...'))
 * 3. Online-Modus optional: Engine in api/src/Games + GameRegistry::default()
 */
export const GAMES: GameDefinition[] = [
  {
    id: 'memory',
    title: 'Memory',
    emoji: '🃏',
    color: '#9b6bff',
    description: 'Finde die Paare – allein, zusammen oder online.',
    category: 'gedaechtnis',
    minAge: 4,
    maxPlayers: 4,
    online: true,
    status: 'ready',
    recordLabel: (n) => `Rekord ${n} Züge`,
    component: lazy(() => import('./memory/MemoryGame')),
  },
  {
    id: 'rechnen',
    title: 'Rechen-Rakete',
    emoji: '🚀',
    color: '#ff7a45',
    description: 'Zählen, Plus, Minus, Mal – jeder auf seiner Stufe.',
    category: 'rechnen',
    minAge: 4,
    maxPlayers: 2,
    online: false,
    status: 'ready',
    component: lazy(() => import('./rechnen/RechenRaketeGame')),
  },
  {
    id: 'buchstaben',
    title: 'Buchstaben-Zoo',
    emoji: '🔤',
    color: '#2fbf8f',
    description: 'Anlaute hören, Lücken füllen, Wörter bauen – mit Vorlesen.',
    category: 'buchstaben',
    minAge: 4,
    maxPlayers: 2,
    online: false,
    status: 'ready',
    component: lazy(() => import('./buchstaben/BuchstabenZooGame')),
  },
  {
    id: 'muster',
    title: 'Muster-Meister',
    emoji: '🧩',
    color: '#20c4d8',
    description: 'Muster und Zahlenreihen knacken – Perle für Perle.',
    category: 'logik',
    minAge: 4,
    maxPlayers: 2,
    online: false,
    status: 'ready',
    component: lazy(() => import('./muster/MusterMeisterGame')),
  },
]

export const CATEGORY_LABELS: Record<GameCategory, string> = {
  gedaechtnis: 'Gedächtnis',
  rechnen: 'Rechnen',
  buchstaben: 'Buchstaben',
  logik: 'Knobeln',
}

export function findGame(id: string | undefined): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id)
}
