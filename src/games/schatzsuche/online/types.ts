import type { TurnView } from '../../sdk/board/OnlineBoardRoom'
import type { Shot } from '../model/map'

/** Sicht eines Geräts (api/src/Games/HuntEngine.php) – fremde Verstecke erst nach dem Spiel. */
export interface HuntServerView extends TurnView {
  phase: 'hide' | 'hunt'
  /** Wer hat schon versteckt? (nach Sitz) */
  ready: boolean[]
  /** Eigene Verstecke */
  mine: number[] | null
  /** Alle Verstecke, sobald das Spiel vorbei ist */
  revealed: number[][] | null
  /** Suchversuche je Sitz (auf der Karte des anderen) */
  shots: Shot[][]
  last: (Shot & { player: number }) | null
}
