// Vier in einer Reihe: 7 Spalten × 6 Reihen, Index = row * COLS + col (row 0 = oben). Rein, testbar.

export const COLS = 7
export const ROWS = 6
export type Cell = 0 | 1 | null
export type Grid = Cell[]

export const emptyGrid = (): Grid => Array(COLS * ROWS).fill(null)
const at = (r: number, c: number) => r * COLS + c

/** Unterste freie Reihe der Spalte, -1 = voll. */
export function dropRow(g: Grid, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) if (g[at(r, col)] === null) return r
  return -1
}

export const validCols = (g: Grid) => Array.from({ length: COLS }, (_, c) => c).filter((c) => dropRow(g, c) >= 0)

export function drop(g: Grid, col: number, player: 0 | 1): { grid: Grid; index: number } | null {
  const r = dropRow(g, col)
  if (r < 0) return null
  const grid = [...g]
  grid[at(r, col)] = player
  return { grid, index: at(r, col) }
}

const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]] as const

/** Alle Viererfenster des Bretts (für Sieg und Bewertung). */
const WINDOWS: number[][] = (() => {
  const out: number[][] = []
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    for (const [dr, dc] of DIRS) {
      const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k])
      if (cells.every(([rr, cc]) => rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS)) out.push(cells.map(([rr, cc]) => at(rr, cc)))
    }
  }
  return out
})()

export function winnerOf(g: Grid): { player: 0 | 1; line: number[] } | null {
  for (const w of WINDOWS) {
    const v = g[w[0]]
    if (v !== null && w.every((i) => g[i] === v)) return { player: v, line: w }
  }
  return null
}

export const isFull = (g: Grid) => validCols(g).length === 0

/** Stellungsbewertung aus Sicht von `me`: offene Zweier/Dreier zählen, Mitte bevorzugt. */
function score(g: Grid, me: 0 | 1): number {
  let s = 0
  for (let r = 0; r < ROWS; r++) if (g[at(r, 3)] === me) s += 3
  for (const w of WINDOWS) {
    let mine = 0, theirs = 0
    for (const i of w) { if (g[i] === me) mine++; else if (g[i] !== null) theirs++ }
    if (theirs === 0) s += mine === 3 ? 5 : mine === 2 ? 2 : 0
    if (mine === 0) s -= theirs === 3 ? 4 : 0
  }
  return s
}

function negamax(g: Grid, depth: number, player: 0 | 1, alpha: number, beta: number): number {
  const w = winnerOf(g)
  if (w) return w.player === player ? 10000 + depth : -10000 - depth
  const cols = validCols(g)
  if (cols.length === 0) return 0
  if (depth === 0) return score(g, player)
  let best = -Infinity
  for (const c of [3, 2, 4, 1, 5, 0, 6].filter((x) => cols.includes(x))) {
    const v = -negamax(drop(g, c, player)!.grid, depth - 1, (1 - player) as 0 | 1, -beta, -alpha)
    if (v > best) best = v
    if (best > alpha) alpha = best
    if (alpha >= beta) break
  }
  return best
}

const winningCol = (g: Grid, p: 0 | 1) => validCols(g).find((c) => winnerOf(drop(g, c, p)!.grid)?.player === p)

/**
 * Eule: leicht = gewinnt, wenn sie es sieht, blockt manchmal, sonst eher Mitte.
 * schlau = denkt 4 Züge voraus (für Kinder schon richtig knifflig).
 */
export function botMove(g: Grid, me: 0 | 1, level: 'kueken' | 'leicht' | 'schlau', rng: () => number = Math.random): number {
  const cols = validCols(g)
  const win = winningCol(g, me)
  if (win !== undefined) return win
  const block = winningCol(g, (1 - me) as 0 | 1)
  if (level !== 'schlau') {
    if (block !== undefined && rng() < 0.5) return block
    const weighted = cols.flatMap((c) => Array(4 - Math.abs(3 - c)).fill(c))
    return weighted[Math.floor(rng() * weighted.length)]
  }
  if (block !== undefined) return block
  let best = cols[0], bestV = -Infinity
  for (const c of cols) {
    const v = -negamax(drop(g, c, me)!.grid, 4, (1 - me) as 0 | 1, -Infinity, Infinity) + rng() * 0.5
    if (v > bestV) { bestV = v; best = c }
  }
  return best
}
