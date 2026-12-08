import { PLATE_SIZE } from '../config/arena.ts'
import { SHOW } from '../config/balance.ts'
import type { MatchState, Plate } from './types.ts'

/** Abstand eines Punkts zum Rand der Platte: positiv = draußen, negativ = drinnen. */
export function edgeDistance(p: Plate, x: number, y: number): number {
  const dx = Math.abs(x - p.x) - PLATE_SIZE.w / 2, dy = Math.abs(y - p.y) - PLATE_SIZE.h / 2
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0)
}

/**
 * Wird es knapp? Die geworfene Kugel rollt langsam aus, nah am Rand einer freien Platte –
 * schafft sie es drauf oder nicht? Dann lohnt die Zeitlupe.
 */
export function isClose(s: MatchState): boolean {
  const b = s.thrown
  if (s.phase !== 'roll' || !b || b.open) return false
  const v = Math.hypot(b.vx, b.vy)
  if (v === 0 || v > SHOW.slowmoBelowSpeed) return false
  return s.plates.some((p) => p.wonBy === null && Math.abs(edgeDistance(p, b.x, b.y)) <= SHOW.slowmoNearCm)
}
