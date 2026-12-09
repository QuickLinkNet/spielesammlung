import type { AbilityId } from '../config/abilities.ts'
import type { Creature } from '../config/creatures.ts'
import type { PlateKind } from '../config/elements.ts'
import type { TrickLevel } from '../config/tricks.ts'

/** 0 = unten (du), 1 = oben (Gegner) */
export type Side = 0 | 1

/** Güte eines Timing-Tricks: 0 = normal · 1 = gut · 2 = perfekt */
export type Grade = 0 | 1 | 2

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
  /** Blitzstart-Güte: mehr Wucht (Masse), solange die Kugel rollt */
  start: Grade
  /** Super-Plopp-Güte: Plopp-Stern = Extra-Kraft, solange das Wesen steht */
  plopp: Grade
  /** Hopser: Sekunden, die die Kugel noch in der Luft ist (fliegt über Kugeln) */
  air?: number
  /** Hopser schon verbraucht (nur über die erste Kugel) */
  hopped?: boolean
  /** Hopser: über dieses Wesen gehüpft („Seite:Platz“) – solange sie sich noch überlappen, kein Zusammenstoß */
  hopOver?: string
  /** von einer Böe weggepustet: rutscht offen mit weniger Bremse, bis es steht */
  blown?: boolean
  /** Fähigkeiten, die in diesem Wurf schon ausgelöst haben (Popup nur einmal) – immer neu zuweisen, nie push */
  fired?: readonly AbilityId[]
}

export interface Plate {
  id: number
  x: number
  y: number
  kind: PlateKind
  /** Element-Platte, die der Anführer dieser Seite gefärbt hat (el1 = 0, el2 = 1) – sonst null */
  leader: Side | null
  wonBy: Side | null
}

/** Wirbel-Kick (kommt in Etappe 5): Rechenschritte seit dem Wurf, Seite. */
export interface Kick {
  from: number
  to: number
  dir: -1 | 1
}

/**
 * Ein Wurf – ein festes Datenpaket, mit dem jedes Gerät denselben Zug nachrechnet (späteres Online-Duell).
 * spin = Drall-Stufe (SPIN_STEPS, −1 … 1) · start = Blitzstart · plopp = Super-Plopp (wird nach dem Plopp eingetragen).
 */
export interface Throw {
  slot: number
  power: number
  angle: number
  spin: number
  start: Grade
  kick: Kick | null
  plopp: Grade
  mega: boolean
}

/** Alte Würfe (nur Wesen, Stärke, Winkel, Drall) gelten weiter: fehlende Felder = normal / aus. */
export type ThrowInput = Pick<Throw, 'slot' | 'power' | 'angle' | 'spin'> & Partial<Throw>

/** tired = müde (negativ: −30 je fehlendem Herz) */
export type BonusKind = 'plate' | 'element' | 'first' | 'star' | 'tired' | 'mutflamme' | 'krone' | 'buh'
export interface Power {
  value: number
  bonuses: { kind: BonusKind; amount: number }[]
}

export interface Battle {
  plate: Plate
  fighters: [Body, Body]
  power: [Power, Power]
  winner: Side
  /** Element-Vorteil: diese Seite schlägt das Element der anderen (null = keiner) */
  advantage: Side | null
  /** 0 = Gegenüberstellung · 1 = Werte sichtbar · 2 = Sieger leuchtet */
  step: 0 | 1 | 2
}

/** plopp = Kugel liegt auf einer Platte, der Plopp-Ring läuft (Tipp = Super-Plopp) */
export type Phase = 'aim' | 'roll' | 'settle' | 'plopp' | 'battle' | 'over'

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
  /** Modus je Seite: Zeitfenster der Tricks, Bahn-Punkte */
  modes: [TrickLevel, TrickLevel]
  /** Drall-Stufe je Seite (Index in SPIN_STEPS), bleibt die ganze Partie gemerkt */
  spinSteps: [number, number]
  /** alle Würfe der Partie (der letzte bekommt seine Plopp-Güte erst nach dem Plopp) */
  throws: Throw[]
}

export type MatchEvent =
  | { type: 'throw'; side: Side; unit: Unit; start: Grade; spin: number }
  | { type: 'plopp'; body: Body; grade: Grade; plate: Plate | null }
  | { type: 'miss'; unit: Unit }
  | { type: 'pushedOut'; unit: Unit }
  | { type: 'battle'; battle: Battle }
  | { type: 'battleStep'; battle: Battle }
  | { type: 'plateWon'; plate: Plate; side: Side; exhausted: Unit | null; battle: Battle }
  | { type: 'recall'; side: Side }
  | AbilityEvent
  | { type: 'turn'; side: Side }
  | { type: 'over'; winner: Side }

/** Zusammenstoß (für Funken + Ton) */
export interface Hit {
  x: number
  y: number
  force: number
  wall: boolean
}

/**
 * Zielen: Stärke (0–maxPower) + Richtung (rad) + Drall der gewählten Stufe; von der Eule = nur zum Zuschauen.
 * back = Finger ist zurück in der Ablage-Zone (nachdem er draußen war): Loslassen legt das Wesen zurück.
 */
export interface Aim {
  power: number
  angle: number
  spin: number
  byOwl: boolean
  back: boolean
}

/**
 * Eine Fähigkeit hat ausgelöst (für Popup, Ton, Tutorial). unit = wessen Fähigkeit, (x, y) = wo das Popup erscheint,
 * target = betroffenes Gegner-Wesen (Platztausch: muss zurück in die Hand).
 */
export interface AbilityEvent {
  type: 'ability'
  ability: AbilityId
  side: Side
  unit: Unit
  x: number
  y: number
  target?: Unit
}
