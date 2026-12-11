// Schatzsuche: 5×5-Karte, Spalten A–E, Reihen 1–5. Daneben zeigt der "Metalldetektor",
// wie viele Schätze rundherum liegen – so wird aus Raten Knobeln. Rein, testbar.

export const SIZE = 5
export const TREASURES = 4
export const LETTERS = 'ABCDE'

export const coord = (i: number) => `${LETTERS[i % SIZE]}${Math.floor(i / SIZE) + 1}`

export function neighbors(i: number): number[] {
  const r = Math.floor(i / SIZE), c = i % SIZE
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const rr = r + dr, cc = c + dc
    if ((dr || dc) && rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) out.push(rr * SIZE + cc)
  }
  return out
}

export function randomTreasures(rng: () => number = Math.random): number[] {
  const cells = Array.from({ length: SIZE * SIZE }, (_, i) => i)
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]]
  }
  return cells.slice(0, TREASURES).sort((a, b) => a - b)
}

export interface Shot { cell: number; hit: boolean; /** bei Wasser: Schätze rundherum */ near: number }

export function shoot(treasures: number[], cell: number): Shot {
  const hit = treasures.includes(cell)
  return { cell, hit, near: hit ? 0 : neighbors(cell).filter((n) => treasures.includes(n)).length }
}

export const found = (shots: Shot[]) => shots.filter((s) => s.hit).length

/** Ergebnis zum Vorlesen und Anzeigen, z. B. "C3: Wasser – 2 Schätze in der Nähe." */
export function shotText({ cell, hit, near }: Shot): string {
  if (hit) return `${coord(cell)}: Schatz gefunden!`
  if (near) return `${coord(cell)}: Wasser – ${near} ${near === 1 ? 'Schatz' : 'Schätze'} in der Nähe.`
  return `${coord(cell)}: nur Wasser.`
}

export const shotIcon = ({ hit, near }: Shot) => (hit ? '💰' : near ? '📡' : '🌊')

/**
 * Eule: leicht = zufälliges freies Feld.
 * schlau = nutzt die Detektor-Zahlen: Nachbarn einer 0 sind sicher leer, hohe Zahlen ziehen an.
 */
export function botShot(shots: Shot[], level: 'kueken' | 'leicht' | 'schlau', rng: () => number = Math.random): number {
  const done = new Set(shots.map((s) => s.cell))
  const open = Array.from({ length: SIZE * SIZE }, (_, i) => i).filter((i) => !done.has(i))
  if (level !== 'schlau') return open[Math.floor(rng() * open.length)]
  const hits = new Set(shots.filter((s) => s.hit).map((s) => s.cell))
  const rate = (cell: number) => {
    let score = 0.1
    for (const s of shots) {
      if (s.hit || !neighbors(s.cell).includes(cell)) continue
      const left = s.near - neighbors(s.cell).filter((n) => hits.has(n)).length
      if (left <= 0) return -1
      score += left / neighbors(s.cell).filter((n) => !done.has(n)).length
    }
    return score + rng() * 0.05
  }
  return open.reduce((best, c) => (rate(c) > rate(best) ? c : best), open[0])
}
