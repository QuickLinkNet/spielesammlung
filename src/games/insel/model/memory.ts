// Gerätespeicher der Wunderinsel: eigene Insel (allein) + welche Tier-Sticker es schon gab.
import { sanitize, startIsland } from './island.ts'
import type { Tiles } from './island.ts'

const ISLAND_KEY = (userId: number) => `spielewelt.insel.v1.${userId}`
const GIVEN_KEY = (userId: number) => `spielewelt.insel.sticker.v1.${userId}`

export interface SavedIsland {
  /** Neue Insel = neue ID → Tiere geben dort wieder Sticker */
  id: string
  tiles: Tiles
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Speicher voll/privat: dann eben nur für diese Sitzung
  }
}

export function loadIsland(userId: number): SavedIsland | null {
  const saved = read<{ id?: unknown; tiles?: unknown }>(ISLAND_KEY(userId))
  if (!saved || typeof saved.id !== 'string') return null
  return { id: saved.id, tiles: sanitize(saved.tiles) }
}

export function saveIsland(userId: number, island: SavedIsland): void {
  write(ISLAND_KEY(userId), island)
}

export function newIsland(): SavedIsland {
  return { id: `solo-${Date.now().toString(36)}`, tiles: startIsland() }
}

export function wasGiven(userId: number, islandKey: string, creatureId: string): boolean {
  return (read<Record<string, string[]>>(GIVEN_KEY(userId))?.[islandKey] ?? []).includes(creatureId)
}

/** Merkt sich höchstens die letzten 20 Inseln (Speicher wächst nicht endlos). */
export function markGiven(userId: number, islandKey: string, creatureId: string): void {
  const all = read<Record<string, string[]>>(GIVEN_KEY(userId)) ?? {}
  const list = all[islandKey] ?? []
  if (list.includes(creatureId)) return
  const next: Record<string, string[]> = { ...all, [islandKey]: [...list, creatureId] }
  const keys = Object.keys(next)
  for (const k of keys.slice(0, Math.max(0, keys.length - 20))) delete next[k]
  write(GIVEN_KEY(userId), next)
}
