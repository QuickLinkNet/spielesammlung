// Würfel-Wettlauf: alle laufen dieselbe Schlangen-Strecke von Start (0) bis Ziel. Rein, testbar.

export const COLS = 6
export const TRACK = 30
export const GOAL = TRACK - 1
/** Sternfelder: nochmal würfeln */
export const STARS = [4, 10, 15, 20, 25]

/** pos[spieler][figur] = Feld */
export type Positions = number[][]

export const startPositions = (players: number, figures: number): Positions =>
  Array.from({ length: players }, () => Array(figures).fill(0))

/** Feld → Platz im Raster (Schlangenlinie, Start oben links). */
export function cellOf(field: number): { row: number; col: number } {
  const row = Math.floor(field / COLS)
  const col = row % 2 === 0 ? field % COLS : COLS - 1 - (field % COLS)
  return { row, col }
}

export const targetOf = (from: number, roll: number) => Math.min(from + roll, GOAL)

/** Figuren, die ziehen können (eine je Feld – zwei auf demselben Feld sind dieselbe Wahl). */
export function movable(pos: Positions, player: number): number[] {
  const seen = new Set<number>()
  return pos[player].flatMap((p, fig) => {
    if (p >= GOAL || seen.has(p)) return []
    seen.add(p)
    return [fig]
  })
}

export interface MoveResult {
  pos: Positions
  /** Rausgeworfene Figuren [spieler, figur] */
  hits: [number, number][]
  /** Stern oder 6 → nochmal würfeln */
  again: boolean
  won: boolean
}

export function applyMove(pos: Positions, player: number, fig: number, roll: number): MoveResult {
  const to = targetOf(pos[player][fig], roll)
  const next = pos.map((figs) => [...figs])
  next[player][fig] = to
  const hits: [number, number][] = []
  // Start und Ziel sind sicher – dort darf jeder stehen.
  if (to !== 0 && to !== GOAL) {
    next.forEach((figs, p) => figs.forEach((f, i) => {
      if (p !== player && f === to) { next[p][i] = 0; hits.push([p, i]) }
    }))
  }
  const won = next[player].every((f) => f === GOAL)
  return { pos: next, hits, again: !won && (roll === 6 || STARS.includes(to)), won }
}

/** Eule: leicht = irgendeine Figur; schlau = rauswerfen > Ziel > Stern > nicht in Gefahr > hintere Figur. */
export function botChoice(pos: Positions, player: number, roll: number, level: 'kueken' | 'leicht' | 'schlau', rng: () => number = Math.random): number {
  const options = movable(pos, player)
  if (level !== 'schlau' || options.length === 1) return options[Math.floor(rng() * options.length)]
  const rate = (fig: number) => {
    const from = pos[player][fig]
    const to = targetOf(from, roll)
    const res = applyMove(pos, player, fig, roll)
    // Gefahr: steht danach eine fremde Figur 1–6 Felder dahinter?
    const danger = to !== GOAL && pos.some((figs, p) => p !== player && figs.some((f) => f < to && to - f <= 6 && f !== GOAL))
    return res.hits.length * 100 + (to === GOAL ? 60 : 0) + (STARS.includes(to) ? 30 : 0) - (danger ? 20 : 0) - from * 0.5
  }
  return options.reduce((best, f) => (rate(f) > rate(best) ? f : best), options[0])
}
