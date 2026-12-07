import { levelsApi } from '../../core/api/endpoints'
import { giveStickers } from '../../stickers/give'
import type { StickerGift } from '../../stickers/give'
import { progress } from './progression'
import type { LevelChange, RoundStat } from './progression'

interface Outcome<L extends string> {
  levels: Record<number, L>
  changes: LevelChange<L>[]
  gifts: Promise<StickerGift[]>
}

/** Rundenende eines Stufen-Spiels (am Gerät oder im Duell): Stufen anpassen + speichern, Sticker verteilen. */
export function finishLevelRound<L extends string>(gameId: string, order: L[], players: { userId: number; level: L }[], stats: RoundStat[], goal: number): Outcome<L> {
  const result = progress(order, players, stats, goal)
  levelsApi.save(gameId, result.levels).catch(() => undefined)
  const awards = stats.map((st) => ({
    userId: st.userId,
    perfect: st.mistakes === 0 && st.solved >= goal,
    levelUp: result.changes.some((c) => c.userId === st.userId && c.direction === 'up'),
  }))
  return { levels: result.levels, changes: result.changes, gifts: giveStickers(gameId, awards).catch(() => []) }
}
