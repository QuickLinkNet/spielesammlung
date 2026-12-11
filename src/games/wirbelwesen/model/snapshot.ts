import { ARENA } from '../config/arena.ts'
import { makeBody } from './physics.ts'
import type { Grade, MatchState, OverReason, Side, ThrowInput } from './types.ts'

/**
 * Online-Duell: Endstand nach einem Wurf als kleines Datenpaket + Prüfsumme.
 * Beide Geräte sehen sich selbst unten (Seite 0). Gesendet wird immer aus Sicht von Sitz 0 („Server-Sicht“):
 * Sitz 1 dreht seine Arena dafür um 180° (punktsymmetrisch um die Mitte) und tauscht die Seiten.
 * Nach der Wiederholung eines Gegnerwurfs vergleicht das Gerät die Prüfsummen und übernimmt bei Abweichung den Endstand.
 */

export interface SnapBody {
  side: Side
  slot: number
  x: number
  y: number
  spin: number
  open: boolean
  landed: number
  start: Grade
  plopp: Grade
}

export interface Snapshot {
  phase: 'aim' | 'over'
  turn: Side
  winner: Side | null
  reason: OverReason | null
  score: [number, number]
  throwsLeft: [number, number]
  selected: [number, number]
  spinSteps: [number, number]
  landings: number
  lastPlate: Side | null
  /** Herzen + zu Hause je Wesen, [Seite][Platz] */
  units: [number, boolean][][]
  /** Kampf-Sieger je Platte (Reihenfolge wie in der Server-Sicht). Alte Räume schickten [wonBy, held, holder]. */
  plates: (Side | null)[]
  bodies: SnapBody[]
}

/** Halbe Umdrehung: Seiten tauschen, Punkte um die Arena-Mitte spiegeln. */
const other = (s: Side): Side => (1 - s) as Side
const sideOf = <T extends Side | null>(s: T, flip: boolean): T => (flip && s !== null ? other(s) : s) as T
const pairOf = <T>(p: readonly [T, T], flip: boolean): [T, T] => (flip ? [p[1], p[0]] : [p[0], p[1]])
const turnX = (x: number, flip: boolean) => (flip ? 2 * ARENA.x - x : x)
const turnY = (y: number, flip: boolean) => (flip ? 2 * ARENA.y - y : y)

/** Wurfwinkel zwischen eigener Sicht und Server-Sicht (beide Richtungen gleich), bleibt in (−π, π]. */
export function turnAngle(a: number, flip: boolean): number {
  if (!flip) return a
  const b = a + Math.PI
  return b > Math.PI ? b - 2 * Math.PI : b
}

export function turnThrow<T extends ThrowInput>(t: T, flip: boolean): T {
  return { ...t, angle: turnAngle(t.angle, flip) }
}

/** Platte k der einen Sicht ↔ Platte der anderen Sicht (gleiche Stelle nach der Drehung). */
function plateIndex(s: MatchState, k: number, flip: boolean): number {
  if (!flip) return k
  const p = s.plates[k], x = turnX(p.x, true), y = turnY(p.y, true)
  return s.plates.findIndex((q) => Math.abs(q.x - x) < 0.5 && Math.abs(q.y - y) < 0.5)
}

/** Endstand (nur in Ruhe: Phase aim/over) in Server-Sicht. flip = dieses Gerät sitzt auf Sitz 1. */
export function takeSnapshot(s: MatchState, flip: boolean, reason: OverReason | null = null): Snapshot {
  const plates: Snapshot['plates'] = s.plates.map((_, k) => {
    const p = s.plates[plateIndex(s, k, flip)]
    return sideOf(p.wonBy, flip)
  })
  return {
    phase: s.phase === 'over' ? 'over' : 'aim',
    turn: sideOf(s.turn, flip), winner: sideOf(s.winner, flip), reason: reason && turnReason(reason, flip),
    score: pairOf(s.score, flip), throwsLeft: pairOf(s.throwsLeft, flip), selected: pairOf(s.selected, flip),
    spinSteps: pairOf(s.spinSteps, flip), landings: s.landings, lastPlate: sideOf(s.lastPlate, flip),
    units: pairOf(s.units, flip).map((team) => team.map((u): [number, boolean] => [u.hp, u.home])),
    plates,
    bodies: s.bodies.map((b) => ({
      side: sideOf(b.unit.side, flip), slot: b.unit.slot, x: turnX(b.x, flip), y: turnY(b.y, flip),
      spin: b.spin, open: b.open, landed: b.landed, start: b.start, plopp: b.plopp,
    })),
  }
}

/** Spielende-Grund zwischen den Sichten: beim Schlussgong stehen Kampf-Platten und gezählte Platten drin. */
export function turnReason(r: OverReason, flip: boolean): OverReason {
  if (r.kind !== 'gong' || !flip) return r
  const old = r as unknown as { score?: [number, number] }
  if (!r.battles || !r.counted) return { ...r, ...(old.score ? { score: pairOf(old.score, true) } : {}) }
  return { ...r, battles: pairOf(r.battles, true), counted: pairOf(r.counted, true) }
}

/** Endstand übernehmen (Kugeln liegen still, kein Kampf, kein Plopp offen). */
export function applySnapshot(s: MatchState, snap: Snapshot, flip: boolean): void {
  s.phase = snap.phase
  s.turn = sideOf(snap.turn, flip)
  s.winner = sideOf(snap.winner, flip)
  s.score = pairOf(snap.score, flip)
  s.throwsLeft = pairOf(snap.throwsLeft, flip)
  s.selected = pairOf(snap.selected, flip)
  s.spinSteps = pairOf(snap.spinSteps, flip)
  s.landings = snap.landings
  s.lastPlate = sideOf(snap.lastPlate, flip)
  s.thrown = null
  s.battle = null
  pairOf(snap.units as [[number, boolean][], [number, boolean][]], flip).forEach((team, side) => team.forEach(([hp, home], slot) => {
    const u = s.units[side][slot]
    if (u) { u.hp = hp; u.home = home }
  }))
  snap.plates.forEach((entry, k) => {
    // alte Räume (mit Erobern): [wonBy, held, holder] – Halten gibt es nicht mehr
    const wonBy = Array.isArray(entry) ? (entry[0] as Side | null) : entry
    s.plates[plateIndex(s, k, flip)].wonBy = sideOf(wonBy, flip)
  })
  s.bodies = snap.bodies.map((sb) => {
    const unit = s.units[sideOf(sb.side, flip)][sb.slot]
    const b = makeBody(unit, 0, 0, 0, sb.start)
    return { ...b, x: turnX(sb.x, flip), y: turnY(sb.y, flip), vx: 0, vy: 0, spin: sb.spin, open: sb.open,
      landed: sb.landed, plopp: sb.plopp }
  })
}

/** Prüfsumme (FNV-1a) über den Endstand, Orte auf 1/10 cm gerundet – kleine Gleitkomma-Reste zählen nicht. */
export function checksum(snap: Snapshot): string {
  const r = (v: number) => Math.round(v * 10)
  const text = JSON.stringify({ ...snap, reason: null, bodies: snap.bodies.map((b) => ({ ...b, x: r(b.x), y: r(b.y), spin: r(b.spin) })) })
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}
