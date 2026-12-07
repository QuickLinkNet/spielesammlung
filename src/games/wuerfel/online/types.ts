import type { TurnView } from '../../sdk/board/OnlineBoardRoom'
import type { Positions } from '../model/race'

/** Der letzte Zug, so wie der Server ihn meldet (api/src/Games/RaceEngine.php). */
export interface RaceMove {
  /** Sitz-Index */
  player: number
  fig: number
  from: number
  to: number
  roll: number
  /** Rausgeworfen: [Sitz, Figur] */
  hits: [number, number][]
  again: boolean
}

export interface RaceServerView extends TurnView {
  figures: 1 | 2
  pos: Positions
  phase: 'roll' | 'choose'
  roll: number | null
  /** Zählt jeden Wurf (für die Würfel-Animation auf allen Geräten) */
  rolls: number
  last: RaceMove | null
}
