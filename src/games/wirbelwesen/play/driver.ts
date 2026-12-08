import type { TrickLevel } from '../config/tricks'
import type { Aim, Body, Hit, MatchEvent, MatchState, Side } from '../model/types'

/** Welcher Ring gerade läuft: Spann-Ring beim Halten (Blitzstart) oder Plopp-Ring auf der Platte. since = performance.now() */
export type TrickView =
  | { kind: 'start'; side: Side; since: number; level: TrickLevel }
  | { kind: 'plopp'; side: Side; since: number; level: TrickLevel; body: Body }

/** Show-Momente ohne Spiel-Folgen (für Ton, Text, Effekte). */
export type ShowEvent =
  | { type: 'grab'; side: Side }
  | { type: 'flash'; side: Side }
  | { type: 'ring'; side: Side }
  | { type: 'slowmo' }

export type DriverEvent = MatchEvent | ShowEvent

/**
 * Was die 3D-Arena von einer Partie braucht – allein gegen die Eule heute, später auch online.
 * Geste: Finger runter = grab (Drall fest) · ziehen = aimAt · Finger hoch = release (Blitzstart) · Tipp im Plopp-Ring = ploppTap.
 */
export interface ArenaDriver {
  readonly state: MatchState
  readonly aim: Aim | null
  readonly trick: TrickView | null
  /** 1 = Zeitlupe läuft, 0 = normal */
  readonly slowmo: number
  canAim(): boolean
  canTap(): boolean
  /** Drall-Zeiger jetzt (−1 … 1) im eigenen Modus */
  spinNow(): number
  grab(): void
  aimAt(power: number, angle: number): void
  cancelAim(): void
  release(): void
  ploppTap(): void
  tick(dt: number): Hit[]
  on(fn: (e: DriverEvent) => void): () => void
}
