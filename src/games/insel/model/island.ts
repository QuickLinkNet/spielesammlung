// Inselfelder und Werkzeuge. Rein, ohne Imports außer dem Katalog (Node-Tests).
import { isGround, isItem } from './catalog.ts'
import type { GroundId, ItemId, Kind, ToolId } from './catalog.ts'

export const SIZE = 8

export interface Tile {
  g: GroundId
  i: ItemId | null
}

export type Tiles = Tile[]

/** Kleine Startinsel: nicht leer, damit man sofort sieht, wie es geht. */
export function startIsland(): Tiles {
  const tiles: Tiles = Array.from({ length: SIZE * SIZE }, () => ({ g: 'gras', i: null }))
  const set = (x: number, y: number, t: Tile) => { tiles[y * SIZE + x] = t }
  set(1, 1, { g: 'gras', i: 'baum' })
  set(6, 2, { g: 'gras', i: 'tanne' })
  set(2, 5, { g: 'gras', i: 'blume' })
  set(5, 6, { g: 'sand', i: null })
  set(6, 6, { g: 'sand', i: null })
  set(4, 3, { g: 'wasser', i: null })
  return tiles
}

/**
 * Werkzeug auf ein Feld anwenden. Freundlich statt streng:
 * Ding auf Wasser → wird zu Wiese mit Ding; Wasser spült das Ding weg;
 * Wegräumen nimmt erst das Ding, dann wird der Boden wieder Wiese.
 */
export function applyTool(tile: Tile, tool: ToolId): Tile {
  if (tool === 'schaufel') return tile.i ? { g: tile.g, i: null } : { g: 'gras', i: null }
  if (tool === 'wasser') return { g: 'wasser', i: null }
  if (isGround(tool)) return { g: tool, i: tile.g === 'wasser' ? null : tile.i }
  if (isItem(tool)) return { g: tile.g === 'wasser' ? 'gras' : tile.g, i: tool }
  return tile
}

export function placeAt(tiles: Tiles, index: number, tool: ToolId): Tiles {
  const old = tiles[index]
  if (!old) return tiles
  const next = applyTool(old, tool)
  if (next.g === old.g && next.i === old.i) return tiles
  return tiles.map((t, i) => (i === index ? next : t))
}

/** Wie oft gibt es welchen Boden/welches Ding? */
export function countKinds(tiles: Tiles): Record<Kind, number> {
  const counts = { gras: 0, sand: 0, wasser: 0, baum: 0, tanne: 0, blume: 0, pilz: 0, moehre: 0, haus: 0, laterne: 0, stein: 0 }
  for (const t of tiles) {
    counts[t.g]++
    if (t.i) counts[t.i]++
  }
  return counts
}

export const neighbors = (index: number): number[] => {
  const x = index % SIZE, y = Math.floor(index / SIZE)
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => [x + dx, y + dy])
    .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE)
    .map(([nx, ny]) => ny * SIZE + nx)
}

/** Eingelesene Daten prüfen (localStorage, Server) – kaputte Felder werden zu Wiese. */
export function sanitize(raw: unknown): Tiles {
  const list = Array.isArray(raw) ? raw : []
  return Array.from({ length: SIZE * SIZE }, (_, i) => {
    const t = list[i] as Partial<Tile> | undefined
    const g = t && typeof t.g === 'string' && isGround(t.g) ? t.g : 'gras'
    const item = t && typeof t.i === 'string' && isItem(t.i) && g !== 'wasser' ? t.i : null
    return { g, i: item }
  })
}
