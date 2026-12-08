import type { Creature } from '../config/creatures.ts'
import type { PlateKind } from '../config/elements.ts'

/** 0 = unten (du), 1 = oben (Gegner) */
export type Side = 0 | 1

/** Ein Wesen im Team: zu Hause (in der Hand) oder auf dem Feld, mit Herzen. */
export interface Unit {
  creature: Creature
  side: Side
  slot: number
  home: boolean
  hp: number
}

/** Eine Kugel auf dem Feld. open = aufgeploppt, das Wesen steht. */
export interface Body {
  unit: Unit
  x: number
  y: number
  vx: number
  vy: number
  spin: number
  /** Roll-Winkel, nur für die Anzeige */
  rot: number
  open: boolean
  /** Reihenfolge des Aufploppens (Schild-Platte: wer zuerst da war) */
  landed: number
}

export interface Plate {
  id: number
  x: number
  y: number
  kind: PlateKind
  wonBy: Side | null
}

/** Ein Wurf – genug, um ihn auf jedem Gerät gleich nachzurechnen (für ein späteres Online-Duell). */
export interface Throw {
  slot: number
  power: number
  angle: number
  spin: number
}

export type BonusKind = 'plate' | 'element' | 'first'
export interface Power {
  value: number
  bonuses: { kind: BonusKind; amount: number }[]
}

export interface Battle {
  plate: Plate
  fighters: [Body, Body]
  power: [Power, Power]
  winner: Side
  /** 0 = Gegenüberstellung · 1 = Werte sichtbar · 2 = Sieger leuchtet */
  step: 0 | 1 | 2
}

export type Phase = 'aim' | 'roll' | 'settle' | 'battle' | 'over'

export interface MatchState {
  phase: Phase
  turn: Side
  units: [Unit[], Unit[]]
  plates: Plate[]
  bodies: Body[]
  selected: [number, number]
  score: [number, number]
  landings: number
  thrown: Body | null
  battle: Battle | null
  winner: Side | null
}

export type MatchEvent =
  | { type: 'throw'; side: Side; unit: Unit }
  | { type: 'plopp'; body: Body }
  | { type: 'miss'; unit: Unit }
  | { type: 'pushedOut'; unit: Unit }
  | { type: 'battle'; battle: Battle }
  | { type: 'battleStep'; battle: Battle }
  | { type: 'plateWon'; plate: Plate; side: Side; exhausted: Unit | null }
  | { type: 'recall'; side: Side }
  | { type: 'turn'; side: Side }
  | { type: 'over'; winner: Side }

/** Zusammenstoß (für Funken + Ton) */
export interface Hit {
  x: number
  y: number
  force: number
  wall: boolean
}

/** Zielen: Stärke (0–maxPower) + Richtung (rad); von der Eule = nur zum Zuschauen. */
export interface Aim {
  power: number
  angle: number
  byOwl: boolean
}
