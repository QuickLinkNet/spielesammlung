import type { Element } from '../config/elements'
import type { TrickLevel } from '../config/tricks'
import type { Team } from '../model/teams'
import type { Aim, Body, Hit, MatchEvent, MatchState, OverReason, Plate, Side } from '../model/types'

/** Welcher Ring gerade läuft: Spann-Ring beim Halten (Blitzstart) oder Plopp-Ring auf der Platte. since = performance.now() */
export type TrickView =
  | { kind: 'start'; side: Side; since: number; level: TrickLevel }
  | { kind: 'plopp'; side: Side; since: number; level: TrickLevel; body: Body }

/** Show-Momente und lernbare Handgriffe ohne Spiel-Folgen (für Ton, Text, Effekte – und das spätere Tutorial). */
export type ShowEvent =
  /** Wesen gegriffen (Finger aufs Feld), der Spann-Ring beginnt */
  | { type: 'grab'; side: Side }
  /** Finger in der Ablage-Zone losgelassen: kein Wurf, der Zug bleibt. pulled = war vorher draußen (nicht nur angetippt) */
  | { type: 'putBack'; side: Side; pulled: boolean }
  /** Drall-Rad: Stufe (Index in SPIN_STEPS) und ihr Wert (−1 … 1) */
  | { type: 'spinSet'; side: Side; step: number; spin: number }
  /** Wesen in der Leiste gewählt (slot = Platz im Team, id = Wesen) */
  | { type: 'select'; side: Side; slot: number; id: string }
  | { type: 'flash'; side: Side }
  | { type: 'ring'; side: Side }
  | { type: 'slowmo' }
  /** Boccia-Finale nach dem Schlussgong: diese Platte wird für side gezählt, total = Stand danach (Kampf-Platten + bisher gezählt) */
  | { type: 'count'; plate: Plate; side: Side; total: [number, number] }
  /** Auszählen fertig – jetzt kommt der Siegerbildschirm */
  | { type: 'finaleDone'; winner: Side; reason: OverReason }

export type DriverEvent = MatchEvent | ShowEvent

/** Team-Wahl (TeamDraft.on): Wesen rein/raus, Anführer gewechselt, Zufall/Wie letztes Mal, Eule hat gewählt. */
export type TeamEvent =
  | { type: 'teamPick'; id: string; team: Team }
  | { type: 'teamDrop'; id: string; team: Team }
  | { type: 'leader'; id: string; team: Team }
  | { type: 'teamSet'; how: 'random' | 'last'; team: Team }
  | { type: 'teamsReady'; teams: [Team, Team]; leaders: [Element, Element] }

/**
 * Was die 3D-Arena von einer Partie braucht – allein gegen die Eule heute, später auch online.
 * Vor dem Greifen: Drall-Rad (setSpin). Geste: Finger runter = grab · ziehen = aimAt · Finger hoch = release
 * (Blitzstart – oder Zurücklegen in der Ablage-Zone) · Tipp im Plopp-Ring = ploppTap.
 */
export interface ArenaDriver {
  readonly state: MatchState
  readonly aim: Aim | null
  readonly trick: TrickView | null
  /** 1 = Zeitlupe läuft, 0 = normal */
  readonly slowmo: number
  /** Hilfen zeigen (Kampf-Orakel, „Tipp!“, „Ziel: 3 Platten“) – in frühen Übungs-Lektionen aus, sonst an */
  readonly hints?: boolean
  canAim(): boolean
  canTap(): boolean
  /** Drall-Rad bedienbar? (eigener Zug, nicht beim Ziehen/Werfen) */
  canSpin(): boolean
  setSpin(step: number): void
  grab(): void
  aimAt(power: number, angle: number): void
  cancelAim(): void
  release(): void
  ploppTap(): void
  /** Tippen aufs Kampf-Fenster: nächster Kampf-Schritt sofort */
  hurryBattle(): void
  tick(dt: number): Hit[]
  on(fn: (e: DriverEvent) => void): () => void
}
