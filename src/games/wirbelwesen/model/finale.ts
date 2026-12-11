import { plateAt } from './physics.ts'
import { bodiesOn } from './rules.ts'
import type { Body, MatchState, OverReason, Plate, Side, TieRule, Unit } from './types.ts'

/**
 * Boccia-Finale (Spieldesign § 2.4): Beim Schlussgong (beide Seiten haben ihre Würfe gemacht) zählt jede noch freie Platte,
 * auf der nur Wesen EINER Seite stehen, für diese Seite. Ergebnis = Kampf-Platten + gezählte Platten.
 * Dazu: EIN Wesen zurückrufen, wenn die Hand leer ist. Nur reine Rechnungen – match.ts ruft sie auf.
 */

const other = (side: Side) => (1 - side) as Side

/** Für wen zählt diese Platte gerade im Finale? Frei (kein Kampf-Sieger) und nur Wesen einer Seite drauf – sonst null. */
export function finaleOwner(s: Pick<MatchState, 'bodies' | 'plates'>, plate: Plate): Side | null {
  if (plate.wonBy !== null) return null
  const on = bodiesOn(s as MatchState, plate)
  const side = on[0]?.unit.side
  if (side === undefined || on.some((b) => b.unit.side !== side)) return null
  return side
}

/** Alle Platten, die gerade im Finale zählen würden (Reihenfolge wie in der Arena). */
export function finalePlates(s: Pick<MatchState, 'bodies' | 'plates'>): { plate: Plate; side: Side }[] {
  const out: { plate: Plate; side: Side }[] = []
  for (const plate of s.plates) {
    const side = finaleOwner(s, plate)
    if (side !== null) out.push({ plate, side })
  }
  return out
}

/** Gezählte Platten je Seite (ohne Kampf-Platten). */
export function finaleCount(s: Pick<MatchState, 'bodies' | 'plates'>): [number, number] {
  const n: [number, number] = [0, 0]
  for (const { side } of finalePlates(s)) n[side]++
  return n
}

/** So stünde das Finale jetzt: Kampf-Platten + gezählte Platten je Seite (für „jetzt 2 : 1“). */
export function finaleStanding(s: MatchState): [number, number] {
  const c = finaleCount(s)
  return [s.score[0] + c[0], s.score[1] + c[1]]
}

/** Gesamtstand aus einem Spielende-Grund (alte Online-Räume schickten noch `score`). */
export function reasonTotal(r: OverReason): [number, number] | null {
  if (r.kind !== 'gong') return null
  if (!r.battles || !r.counted) return (r as unknown as { score?: [number, number] }).score ?? null
  return [r.battles[0] + r.counted[0], r.battles[1] + r.counted[1]]
}

/**
 * Schlussgong: Boccia-Finale. Mehr (Kampf-Platten + gezählte Platten) gewinnt.
 * Gleichstand → mehr Herzen gesamt → wer den letzten Kampf gewonnen hat → wer NICHT angefangen hat (es gibt immer einen Sieger).
 */
export function gongWinner(s: MatchState): { winner: Side; reason: OverReason } {
  const battles: [number, number] = [s.score[0], s.score[1]]
  const counted = finaleCount(s)
  const total = (side: Side) => battles[side] + counted[side]
  const by = (f: (side: Side) => number): Side | null => (f(0) === f(1) ? null : f(0) > f(1) ? 0 : 1)
  const hearts = (side: Side) => s.units[side].reduce((n, u) => n + Math.max(0, u.hp), 0)
  const reason = (tie: TieRule | null): OverReason => ({ kind: 'gong', battles, counted, tie })
  const lead = by(total)
  if (lead !== null) return { winner: lead, reason: reason(null) }
  const tie = ([['hearts', by(hearts)], ['last', s.lastPlate]] as const).find(([, w]) => w !== null)
  if (tie) return { winner: tie[1] as Side, reason: reason(tie[0]) }
  return { winner: other(s.starter), reason: reason('start') }
}

function toHand(s: MatchState, b: Body): void {
  s.bodies.splice(s.bodies.indexOf(b), 1)
  b.unit.home = true
}

/**
 * Hand leer: EIN Wesen kommt zurück – bevorzugt eins, das sich eine Platte mit einem Team-Kollegen teilt,
 * sonst das, das am frühesten gelandet ist.
 */
export function recallOne(s: MatchState, side: Side): Unit | null {
  const mine = s.bodies.filter((b) => b.unit.side === side && b.unit.hp > 0).sort((a, b) => a.landed - b.landed)
  const plateOf = (b: Body) => plateAt(s.plates, b.x, b.y)
  const shared = mine.find((b) => plateOf(b) && mine.some((m) => m !== b && plateOf(m) === plateOf(b)))
  const pick = shared ?? mine[0]
  if (!pick) return null
  toHand(s, pick)
  return pick.unit
}
