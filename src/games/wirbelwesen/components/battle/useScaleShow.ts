import { useEffect, useState } from 'react'
import { playSound } from '../../../../core/sound'
import { TIMING } from '../../config/balance'
import { dropOrder } from '../../model/scale'
import type { Battle } from '../../model/types'

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Wie viele Boni (dropOrder) schon auf der Waage liegen: Schritt 0 keiner, Schritt 1 einer nach dem anderen
 * (TIMING.battle.dropLead, dann alle perDrop ms, mit Ton), Schritt 2 alle. „Bewegung reduzieren“: alle auf einmal.
 */
export function useScaleShow(battle: Battle): number {
  const total = dropOrder(battle).length
  const { step } = battle
  /** gefallene Klötze in Schritt 1 – gehört zu genau diesem Kampf */
  const [fall, setFall] = useState<{ battle: Battle; count: number } | null>(null)
  const calm = reduced()
  useEffect(() => {
    if (step === 2) playSound('whoosh')
    if (step !== 1 || calm) return
    const timers = dropOrder(battle).map((b, i) => window.setTimeout(() => {
      setFall({ battle, count: i + 1 })
      playSound(b.amount < 0 ? 'tick' : 'pop')
    }, TIMING.battle.dropLead + i * TIMING.battle.perDrop))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [battle, step, calm])
  if (step === 0) return 0
  if (step === 2 || calm) return total
  return fall?.battle === battle ? fall.count : 0
}
