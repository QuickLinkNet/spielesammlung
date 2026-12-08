import type { PlateKind } from './elements.ts'

/** Spielfeld in Welt-Einheiten (1 Einheit = 1 cm): runde Schale, zwei Startplätze, fünf Kraftplatten. */
export const ARENA = { x: 300, y: 440, radius: 300 }

/** Startplätze: [0] unten (du), [1] oben (Gegner). */
export const LAUNCH: readonly [{ x: number; y: number }, { x: number; y: number }] = [
  { x: 300, y: 690 },
  { x: 300, y: 190 },
]

export const PLATE_SIZE = { w: 124, h: 88 }

/**
 * Platz einer Kraftplatte. el1 = Element deines Anführers (unten), el2 = Element des gegnerischen Anführers (oben).
 * Punktsymmetrisch um die Mitte: (x, y) ↔ (600 − x, 880 − y), el1 ↔ el2 – die eigene Element-Platte liegt vorn links.
 */
export interface PlateSlot {
  x: number
  y: number
  kind: PlateKind | 'el1' | 'el2'
}

/** Mondwiese A „Kreuz“ (Spieldesign § 6). Weitere Arenen folgen in Etappe 4. */
export const PLATES: readonly PlateSlot[] = [
  { x: 195, y: 295, kind: 'el1' },
  { x: 405, y: 295, kind: 'el2' },
  { x: 300, y: 440, kind: 'shield' },
  { x: 195, y: 585, kind: 'el1' },
  { x: 405, y: 585, kind: 'el2' },
]
