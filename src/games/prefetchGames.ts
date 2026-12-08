import { prefetchInIdle } from '../core/prefetch'
import { GAMES } from './registry'

let started = false

/** Einmal pro Start alle Spiele still vorladen – danach öffnet jedes sofort. 3D-Spiele (three.js) zuletzt. */
export function prefetchGames(): void {
  if (started) return
  started = true
  const order = [...GAMES].sort((a, b) => Number(!!a.heavy) - Number(!!b.heavy))
  prefetchInIdle(order.flatMap((g) => (g.preload ? [g.preload] : [])))
}
