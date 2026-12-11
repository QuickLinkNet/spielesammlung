import type { TurnView } from '../../sdk/online/useOnlineRoom'
import type { TrickLevel } from '../config/tricks'
import type { Snapshot } from '../model/snapshot'
import type { OverReason, Side } from '../model/types'
import type { WireThrow } from '../play/OnlineMatch'

/** Sicht des Servers auf ein Wirbelwesen-Duell (api/src/Games/WirbelwesenEngine.php). Seiten = Sitz-Index. */
export interface WirbelView extends TurnView {
  phase: 'draft' | 'play' | 'over'
  /** Sitz, der den ersten Wurf hat (wer zuletzt gewählt hat) */
  starter: Side
  /** gewählte Wesen je Sitz, Platz 0 = Anführer */
  picks: [string[], string[]]
  modes: [TrickLevel | null, TrickLevel | null]
  score: [number, number]
  /** letzter Wurf (n = Zugnummer im Raum) */
  last: { n: number; seat: Side; throw: WireThrow['throw']; sum: string } | null
  /** Endstand nach dem letzten Wurf */
  snap: Snapshot | null
  reason: OverReason | null
}

export const GAME_ID = 'wirbelwesen'
export const TITLE = '🌀 Wirbelwesen'
