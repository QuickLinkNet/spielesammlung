import { lazy } from 'react'
import type { GameCategory, GameDefinition } from '../core/types'

/**
 * Zentrale Spiele-Liste. Neues Spiel:
 * 1. Ordner src/games/<id>/ mit einer Komponente, die GameProps annimmt (default export)
 * 2. Eintrag hier mit status 'ready' und component: lazy(() => import('./<id>/...'))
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
    component: lazy(() => import('./memory/MemoryGame')),
  },
  {
    id: 'rechnen',
    title: 'Rechen-Rakete',
    emoji: '🚀',
    color: '#ff7a45',
    description: 'Plus und Minus bis 20.',
    category: 'rechnen',
    minAge: 5,
    maxPlayers: 2,
    online: false,
    status: 'soon',
  },
  {
    id: 'buchstaben',
    title: 'Buchstaben-Zoo',
    emoji: '🔤',
    color: '#3bd6a6',
    description: 'Welcher Buchstabe fehlt?',
    category: 'buchstaben',
    minAge: 5,
    maxPlayers: 1,
    online: false,
    status: 'soon',
  },
  {
    id: 'muster',
    title: 'Muster-Meister',
    emoji: '🧩',
    color: '#20c4d8',
    description: 'Was kommt als Nächstes?',
    category: 'logik',
    minAge: 4,
    maxPlayers: 1,
    online: false,
    status: 'soon',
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
