import { SCORING } from '../config/balance.ts'
import { bodiesOn, champion, powerOf, winnerOf } from './rules.ts'
import type { Element } from '../config/elements.ts'
import type { Body, Grade, MatchState, Plate, Side, Unit } from './types.ts'

/**
 * Kampf-Orakel: Was passiert, wenn das gewählte Wesen auf dieser Platte landet? Keine zweite Rechnung –
 * ein gedachtes Wesen steht auf der Platte (kommt als Letztes an, ohne Super-Plopp) und der echte Kampf
 * (champion · powerOf · winnerOf) wird ausgerechnet.
 */
export type OracleSign =
  /** Gegner steht drauf: mein Wert gegen den stärksten Verteidiger (foe = sein Element). star = so viel Super-Plopp reicht */
  | { kind: 'fight'; mine: number; theirs: number; foe: Element; verdict: 'win' | 'star' | 'lose'; star: Grade | null }
  /** leer: Bonus, den mein Wesen dort bekäme (Element-Platte, Schild), sonst null = „zählt am Ende“ (Boccia-Finale) */
  | { kind: 'empty'; bonus: 'plate' | 'first' | null; amount: number }
  /** nur eigene Wesen drauf */
  | { kind: 'own' }

/** Das gerade gewählte Wesen der Seite, wenn es werfen darf (in der Hand, noch Herzen). */
export function chosenUnit(s: MatchState, side: Side): Unit | null {
  const u = s.units[side][s.selected[side]]
  return u && u.home && u.hp > 0 ? u : null
}

function ghost(s: MatchState, unit: Unit, plate: Plate, plopp: Grade): Body {
  const last = Math.max(s.landings, ...s.bodies.map((b) => b.landed))
  return { unit, x: plate.x, y: plate.y, vx: 0, vy: 0, spin: 0, rot: 0, open: true, landed: last + 1, start: 0, plopp }
}

/** Kampf auf der Platte mit dem gedachten Wesen (plopp = angenommener Super-Plopp). */
function fight(s: MatchState, unit: Unit, plate: Plate, foes: Body[], plopp: Grade) {
  const me = ghost(s, unit, plate, plopp), field = { bodies: [...s.bodies, me], plates: s.plates }
  const def = champion(field, foes, [me], plate) as Body
  const mine = powerOf(me, plate, def, field), theirs = powerOf(def, plate, me, field)
  return { mine: mine.value, theirs: theirs.value, foe: def.unit.creature.element, won: winnerOf([me, def], [mine, theirs]) === 0 }
}

/** Schild für eine Platte (null = schon vergeben). */
export function oracleSign(s: MatchState, unit: Unit, plate: Plate): OracleSign | null {
  if (plate.wonBy !== null) return null
  const on = bodiesOn(s, plate)
  const foes = on.filter((b) => b.unit.side !== unit.side)
  if (foes.length === 0) {
    if (on.length > 0) return { kind: 'own' }
    if (plate.kind === unit.creature.element) return { kind: 'empty', bonus: 'plate', amount: SCORING.plateBonus }
    if (plate.kind === 'shield') return { kind: 'empty', bonus: 'first', amount: SCORING.shieldBonus }
    return { kind: 'empty', bonus: null, amount: 0 }
  }
  const { mine, theirs, foe, won } = fight(s, unit, plate, foes, 0)
  const star = won ? null : ([1, 2] as const).find((g) => fight(s, unit, plate, foes, g).won) ?? null
  return { kind: 'fight', mine, theirs, foe, verdict: won ? 'win' : star ? 'star' : 'lose', star }
}

/** Alle Schilder für den Zug dieser Seite (leer außerhalb des eigenen Zielens). */
export function oracle(s: MatchState, side: Side): { plate: Plate; sign: OracleSign }[] {
  if (s.phase !== 'aim' || s.turn !== side || s.battle) return []
  const unit = chosenUnit(s, side)
  if (!unit) return []
  const out: { plate: Plate; sign: OracleSign }[] = []
  for (const plate of s.plates) {
    const sign = oracleSign(s, unit, plate)
    if (sign) out.push({ plate, sign })
  }
  return out
}

/** Kraft auf der Hand-Karte: Grundkraft inkl. „müde“ (−tiredPerHeart je fehlendem Herz). */
export function handPower(unit: Unit): { value: number; tired: number } {
  const tired = Math.max(0, SCORING.hearts - unit.hp) * SCORING.tiredPerHeart
  return { value: unit.creature.kraft - tired, tired }
}

/**
 * Text für das Schild einer leeren Platte: Bonus („+100 🌱“, „🛡️ +80 wer zuerst“) – ohne Bonus „📍 zählt am Ende“,
 * solange es ein Boccia-Finale gibt (Wurf-Zähler an). icon = Element-Symbol des gewählten Wesens, shield = Schild-Symbol.
 */
export function emptyText(sign: Extract<OracleSign, { kind: 'empty' }>, finale: boolean, icon: string, shield: string): string | null {
  if (sign.bonus === 'plate') return `+${sign.amount} ${icon}`
  if (sign.bonus === 'first') return `${shield} +${sign.amount} wer zuerst`
  return finale ? '📍 zählt am Ende' : null
}
