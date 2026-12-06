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
  {
    id: 'dreigewinnt',
    title: 'Drei gewinnt',
    emoji: '❌',
    color: '#ff6b9a',
    description: 'Drei in einer Reihe – gegen Geschwister oder die Eule.',
    category: 'klassiker',
    minAge: 4,
    maxPlayers: 2,
    online: false,
    status: 'ready',
    component: lazy(() => import('./dreigewinnt/DreiGewinntGame')),
  },
  {
    id: 'vierreihe',
    title: 'Vier in einer Reihe',
    emoji: '🔴',
    color: '#3b6fd8',
    description: 'Chips fallen lassen und vier in eine Reihe bringen.',
    category: 'klassiker',
    minAge: 5,
    maxPlayers: 2,
    online: false,
    status: 'ready',
    component: lazy(() => import('./vierreihe/VierInEinerReiheGame')),
  },
  {
    id: 'wuerfel',
    title: 'Würfel-Wettlauf',
    emoji: '🎲',
    color: '#4caf50',
    description: 'Würfeln, hüpfen, rauswerfen – wer ist zuerst im Ziel?',
    category: 'klassiker',
    minAge: 4,
    maxPlayers: 4,
    online: false,
    status: 'ready',
    component: lazy(() => import('./wuerfel/WuerfelWettlaufGame')),
  },
  {
    id: 'schatzsuche',
    title: 'Schatzsuche',
    emoji: '🏴‍☠️',
    color: '#d08a2c',
    description: 'Schätze verstecken und mit Koordinaten wie B3 suchen.',
    category: 'klassiker',
    minAge: 5,
    maxPlayers: 2,
    online: false,
    status: 'ready',
    component: lazy(() => import('./schatzsuche/SchatzsucheGame')),
  },
]

export const CATEGORY_LABELS: Record<GameCategory, string> = {
  gedaechtnis: 'Gedächtnis',
  rechnen: 'Rechnen',
  buchstaben: 'Buchstaben',
  logik: 'Knobeln',
  klassiker: 'Klassiker',
}

export function findGame(id: string | undefined): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id)
}
