import type { ComponentType, LazyExoticComponent } from 'react'
import type { PlayerResult, User } from '../../core/types'

export type GameCategory = 'kreativ' | 'gedaechtnis' | 'rechnen' | 'buchstaben' | 'logik' | 'klassiker' | 'geschick'

/** Was jedes Spiel von der Plattform bekommt. */
export interface GameProps {
  /** Angemeldetes Konto an diesem Gerät */
  me: User
  /** Alle Konten – für Mitspieler am selben Gerät oder online */
  accounts: User[]
  /** Ergebnis einer Runde am selben Gerät speichern (Online-Spiele speichert der Server selbst) */
  onFinish: (results: PlayerResult[], effort?: number) => void
  /** Zurück zur Spieleübersicht */
  onExit: () => void
}

/** Eintrag in der Spiele-Liste (src/games/registry.ts). */
export interface GameDefinition {
  id: string
  title: string
  emoji: string
  color: string
  description: string
  category: GameCategory
  minAge: number
  maxPlayers: number
  /** Gibt es einen Online-Modus (Server-Engine in api/src/Games)? */
  online: boolean
  status: 'ready' | 'soon'
  /** Testversion: spielbar, wird noch umgebaut (Kachel zeigt „🚧 Testversion“) */
  preview?: boolean
  /** Lädt die große 3D-Bibliothek → im Leerlauf zuletzt vorladen */
  heavy?: boolean
  /** Bestwert (kleinster "effort" einer Solo-Runde) in Worten, z. B. "Rekord 18 Züge"; ohne = kein Rekord */
  recordLabel?: (effort: number) => string
  component?: LazyExoticComponent<ComponentType<GameProps>>
  /** Im Leerlauf vorladen (lazyGame) */
  preload?: () => Promise<void>
}
