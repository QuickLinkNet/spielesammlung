import { TIMING } from '../config/balance.ts'
import type { Battle, BonusKind, Side } from './types.ts'

/**
 * Kampf-Show als Waage (Wippe): jede Seite ist ein Turm aus Klötzen.
 * Grundkraft-Klotz + Abzüge (müde) stehen gleich zu Beginn, die übrigen Boni fallen in Schritt 1 einzeln dazu.
 * Abzüge sind Luftballons (amount < 0) – sie ziehen die Seite hoch. Summe aller Klötze einer Seite = powerOf-Wert.
 */
export type BlockKind = 'base' | BonusKind
export interface Block {
  side: Side
  kind: BlockKind
  amount: number
  /** steht schon bei Schritt 0 (Grundkraft, müde) – sonst fällt er in Schritt 1 */
  early: boolean
}

/** Fall-Reihenfolge der Boni (stabil, unabhängig von der Reihenfolge in powerOf) */
const ORDER: BonusKind[] = ['plate', 'element', 'first', 'star', 'mutflamme', 'krone', 'buh']
const EARLY: BonusKind[] = ['tired']

/** Alle Klötze einer Seite: Grundkraft, müde, dann die fallenden Boni in fester Reihenfolge. */
export function sideBlocks(battle: Battle, side: Side): Block[] {
  const { bonuses } = battle.power[side]
  const base: Block = { side, kind: 'base', amount: battle.fighters[side].unit.creature.kraft, early: true }
  const pick = (kinds: BonusKind[], early: boolean) =>
    kinds.flatMap((kind) => bonuses.filter((b) => b.kind === kind).map((b): Block => ({ side, kind, amount: b.amount, early })))
  return [base, ...pick(EARLY, true), ...pick(ORDER, false)]
}

/** Die fallenden Klötze beider Seiten im Wechsel (links zuerst) – so wackelt die Waage hin und her. */
export function dropOrder(battle: Battle): Block[] {
  const [a, b] = ([0, 1] as const).map((side) => sideBlocks(battle, side).filter((k) => !k.early))
  const out: Block[] = []
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) out.push(a[i])
    if (b[i]) out.push(b[i])
  }
  return out
}

/** Gewicht einer Seite, wenn von den fallenden Klötzen erst `dropped` (in dropOrder-Reihenfolge) gelandet sind. */
export function weightAt(battle: Battle, side: Side, dropped: number): number {
  const early = sideBlocks(battle, side).filter((k) => k.early)
  const fallen = dropOrder(battle).slice(0, dropped).filter((k) => k.side === side)
  return [...early, ...fallen].reduce((s, k) => s + k.amount, 0)
}

/** Grad pro Kraftpunkt Unterschied und Grenzen: während der Show höchstens `SWAY`, am Ende kippt sie auf `TIP`. */
export const SCALE_TILT = { perPoint: 0.12, sway: 10, tip: 14 }

/**
 * Neigung des Balkens in Grad (CSS rotate): positiv = rechte Seite (1) schwerer und unten.
 * final = Ergebnis steht fest → kippt ganz zum Sieger (auch bei Gleichstand – da gewinnt, wer zuerst da war).
 */
export function tiltOf(battle: Battle, dropped: number, final = false): number {
  if (final) return battle.winner === 1 ? SCALE_TILT.tip : -SCALE_TILT.tip
  const diff = weightAt(battle, 1, dropped) - weightAt(battle, 0, dropped)
  return Math.max(-SCALE_TILT.sway, Math.min(SCALE_TILT.sway, diff * SCALE_TILT.perPoint))
}

/** Dauer eines Kampf-Schritts (ms, TIMING.battle): Schritt 1 wächst mit der Zahl der fallenden Klötze, gedeckelt. */
export function battleStepDelay(battle: Battle): number {
  const t = TIMING.battle
  if (battle.step === 0) return t.intro
  if (battle.step === 2) return t.tip
  return Math.min(t.dropMax, t.dropLead * 2 + dropOrder(battle).length * t.perDrop)
}
