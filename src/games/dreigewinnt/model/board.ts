// Drei gewinnt: Brett = 9 Felder, Wert = Spieler-Index (0/1) oder null. Rein, testbar.

export type Cell = 0 | 1 | null
export type Board = Cell[]

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const

export const emptyBoard = (): Board => Array(9).fill(null)

/** Gewinner + Gewinnreihe, sonst null. */
export function winnerOf(b: Board): { player: 0 | 1; line: readonly number[] } | null {
  for (const line of LINES) {
    const [a, c, d] = line
    if (b[a] !== null && b[a] === b[c] && b[a] === b[d]) return { player: b[a] as 0 | 1, line }
  }
  return null
}

export const isFull = (b: Board) => b.every((c) => c !== null)
export const freeCells = (b: Board) => b.flatMap((c, i) => (c === null ? [i] : []))

/** Feld, mit dem `player` sofort drei in einer Reihe hätte. */
export function winningMove(b: Board, player: 0 | 1): number | null {
  for (const i of freeCells(b)) {
    const next = [...b]
    next[i] = player
    if (winnerOf(next)?.player === player) return i
  }
  return null
}

/**
 * Eule: leicht = gewinnt, wenn sie es sieht, blockt nur manchmal, sonst Zufall.
 * schlau = gewinnen, blocken, Mitte, Ecken – gut, aber mit Zwickmühlen zu schlagen.
 */
export function botMove(b: Board, me: 0 | 1, level: 'kueken' | 'leicht' | 'schlau', rng: () => number = Math.random): number {
  const free = freeCells(b)
  const other = (1 - me) as 0 | 1
  const win = winningMove(b, me)
  if (win !== null) return win
  const block = winningMove(b, other)
  if (block !== null && (level === 'schlau' || rng() < 0.4)) return block
  if (level === 'schlau') {
    if (b[4] === null) return 4
    const corners = [0, 2, 6, 8].filter((i) => b[i] === null)
    if (corners.length) return corners[Math.floor(rng() * corners.length)]
  }
  return free[Math.floor(rng() * free.length)]
}
