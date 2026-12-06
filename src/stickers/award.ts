// Welche Sticker gibt es nach einer Runde? Rein und testbar (Zufall wird hereingereicht).
import { PAGES, pageForGame } from './catalog.ts'
import type { Sticker } from './catalog.ts'

/** [userId][stickerId] => Anzahl */
export type StickerMap = Record<string, Record<string, number>>

export interface RoundAward {
  userId: number
  /** Ziel geschafft ohne Fehler (Memory: gewonnen) → seltener Sticker */
  perfect: boolean
  /** neue Stufe erreicht → Glitzer-Sticker */
  levelUp: boolean
}

/** Erst die fehlenden Sticker – so füllt sich das Album; ist alles da, gibt es einen doppelten. */
export function pickSticker(pool: Sticker[], owned: Record<string, number>, rng: () => number): Sticker | undefined {
  if (pool.length === 0) return undefined
  const missing = pool.filter((s) => !owned[s.id])
  const from = missing.length > 0 ? missing : pool
  return from[Math.floor(rng() * from.length) % from.length]
}

/** Je Spieler: 1 normaler Sticker, + 1 seltener bei perfekter Runde, + 1 Glitzer bei Level-Up. */
export function awardStickers(gameId: string, players: RoundAward[], owned: StickerMap, rng: () => number = Math.random): Record<number, string[]> {
  const page = pageForGame(gameId)
  const glitzer = PAGES.find((p) => p.id === 'glitzer')?.stickers ?? []
  const out: Record<number, string[]> = {}
  if (!page) return out
  for (const p of players) {
    const mine = owned[String(p.userId)] ?? {}
    const pools = [page.stickers.filter((s) => s.rarity === 'normal')]
    if (p.perfect) pools.push(page.stickers.filter((s) => s.rarity === 'selten'))
    if (p.levelUp) pools.push(glitzer)
    const ids = pools.map((pool) => pickSticker(pool, mine, rng)?.id).filter((id): id is string => !!id)
    if (ids.length > 0) out[p.userId] = ids
  }
  return out
}
