import { SPIN_START, SPIN_STEPS, TRICKS } from '../config/tricks.ts'
import type { TrickLevel } from '../config/tricks.ts'
import type { Rng } from './seed.ts'
import { pickWeighted } from './seed.ts'
import type { Grade } from './types.ts'

/**
 * Timing-Tricks als reine Rechnung (ohne Uhr): Wer misst, gibt die Millisekunden hinein.
 * Spann-Ring: blitzt alle `cycle` ms nach dem Antippen – loslassen nah am Blitz = Blitzstart.
 * Plopp-Ring: berührt die Kugel nach `ring` ms – tippen nah daran = Super-Plopp.
 */

const grade = (off: number, perfect: number, good: number): Grade => (off <= perfect ? 2 : off <= good ? 1 : 0)

/** Drall-Rad: gültige Stufe (0 … 4); Unsinn → gerade. */
export function clampStep(step: number): number {
  if (!Number.isFinite(step)) return SPIN_START
  return Math.max(0, Math.min(SPIN_STEPS.length - 1, Math.round(step)))
}

/** Wert einer Drall-Stufe (−1 … 1), so geht er in den Wurf. */
export const spinOf = (step: number): number => SPIN_STEPS[clampStep(step)]

/** Nächste Stufe zu einem freien Drall-Wert (die Eule plant frei und rundet auf eine Stufe). */
export function nearestStep(value: number): number {
  let best = SPIN_START
  SPIN_STEPS.forEach((v, k) => { if (Math.abs(v - value) < Math.abs(SPIN_STEPS[best] - value)) best = k })
  return best
}

/** Abstand (ms) zum nächsten Blitz. Der erste Blitz kommt nach einem ganzen Takt – schnelles Schnippen zählt nicht. */
export function startOffset(heldMs: number, level: TrickLevel): number {
  const cycle = TRICKS.start.cycle[level]
  const k = Math.max(1, Math.round(heldMs / cycle))
  return Math.abs(heldMs - k * cycle)
}

/** Güte beim Loslassen nach heldMs Halten. */
export function startGrade(heldMs: number, level: TrickLevel): Grade {
  return grade(startOffset(heldMs, level), TRICKS.start.perfect[level], TRICKS.start.good[level])
}

/** Spann-Ring zum Zeichnen: k 0 → 1 schrumpft zur Kugel, flashes = wie oft er schon geblitzt hat. */
export function startRing(heldMs: number, level: TrickLevel): { k: number; flashes: number } {
  const cycle = TRICKS.start.cycle[level]
  return { k: (heldMs % cycle) / cycle, flashes: Math.floor(heldMs / cycle) }
}

/** Güte eines Tipps ms nach dem Start des Plopp-Rings. */
export function ploppGrade(ms: number, level: TrickLevel): Grade {
  return grade(Math.abs(ms - TRICKS.plopp.ring[level]), TRICKS.plopp.perfect[level], TRICKS.plopp.good[level])
}

/** Ohne Tipp ploppt es nach dem Gut-Fenster von selbst (niemand wartet ewig). */
export const ploppDeadline = (level: TrickLevel) => TRICKS.plopp.ring[level] + TRICKS.plopp.good[level]

export const wuchtOf = (g: Grade) => TRICKS.start.mass[g]
export const starOf = (g: Grade) => TRICKS.plopp.star[g]

/** Würfelt eine Güte nach Chancen [normal, gut, perfekt] (Eule). */
export const rollGrade = (chances: readonly number[], rng: Rng) => pickWeighted(chances, rng) as Grade

/** Abstand zum Ziel-Zeitpunkt, der genau die gewürfelte Güte ergibt (Mitte des jeweiligen Fensters). */
function offsetFor(g: Grade, perfect: number, good: number, outer: number, rng: Rng): number {
  const sign = rng() < 0.5 ? -1 : 1
  const off = g === 2 ? perfect * 0.5 * rng() : g === 1 ? (perfect + good) / 2 : (good + outer) / 2
  return sign * off
}

/** Eule: so lange hält sie die Schleuder (um den ersten Blitz nach etwa minMs), damit ihr Loslassen die gewürfelte Güte hat. */
export function owlStartHold(g: Grade, level: TrickLevel, rng: Rng, minMs: number): number {
  const { cycle, perfect, good } = TRICKS.start
  const c = cycle[level]
  const flash = c * Math.max(1, Math.ceil(minMs / c))
  return flash + offsetFor(g, perfect[level], good[level], c / 2, rng)
}

/** Eule: Zeitpunkt ihres Tipps im Plopp-Ring – oder null (kein Tipp, normaler Plopp). */
export function owlPloppTap(g: Grade, level: TrickLevel, rng: Rng): number | null {
  if (g === 0) return null
  const { ring, perfect, good } = TRICKS.plopp
  return ring[level] + offsetFor(g, perfect[level], good[level], good[level], rng)
}

/** Bahn-Punkte: so viele Sekunden der Bahn zeigen (Infinity = ganze Bahn mit Zielkreis). */
export const previewSeconds = (level: TrickLevel) => TRICKS.preview[level]
