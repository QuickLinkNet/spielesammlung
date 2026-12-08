import type { PlateKind } from './elements.ts'

/** Spielfeld in Welt-Einheiten (1 Einheit = 1 cm): runde Schale, zwei Startplätze, fünf Kraftplatten. */
export const ARENA = { x: 300, y: 440, radius: 300 }

/** Startplätze: [0] unten (du), [1] oben (Gegner). */
export const LAUNCH: readonly [{ x: number; y: number }, { x: number; y: number }] = [
  { x: 300, y: 690 },
  { x: 300, y: 190 },
]

export const PLATE_SIZE = { w: 124, h: 88 }

export const PLATES: readonly { x: number; y: number; kind: PlateKind }[] = [
  { x: 195, y: 295, kind: 'fire' },
  { x: 405, y: 295, kind: 'water' },
  { x: 300, y: 440, kind: 'shield' },
  { x: 195, y: 585, kind: 'plant' },
  { x: 405, y: 585, kind: 'fire' },
]
