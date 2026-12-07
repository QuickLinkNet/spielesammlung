import { prefetchInIdle } from '../core/prefetch'
import { GAMES } from './registry'

let started = false

/** Einmal pro Start alle Spiele still vorladen – danach öffnet jedes sofort. Die große 3D-Insel zuletzt. */
export function prefetchGames(): void {
  if (started) return
  started = true
  const order = [...GAMES].sort((a, b) => Number(a.id === 'insel') - Number(b.id === 'insel'))
  prefetchInIdle(order.flatMap((g) => (g.preload ? [g.preload] : [])))
}
