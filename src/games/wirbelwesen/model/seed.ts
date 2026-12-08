/** Zufallszahl 0 ≤ x < 1 – wie Math.random, aber austauschbar. */
export type Rng = () => number

/**
 * Zufall mit Startwert (mulberry32): gleicher Startwert → gleiche Folge.
 * So würfelt die Eule in Tests immer gleich, im Spiel mit wechselndem Startwert.
 */
export function seeded(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Neuer Startwert für eine Partie (Uhrzeit + etwas Zufall). */
export const freshSeed = () => (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0

/** Würfelt einen Index nach Gewichten, z. B. [0.5, 0.35, 0.15] → 0, 1 oder 2. */
export function pickWeighted(weights: readonly number[], rng: Rng): number {
  const total = weights.reduce((s, w) => s + w, 0)
  let r = rng() * total
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i]
    if (r < 0) return i
  }
  return weights.length - 1
}
