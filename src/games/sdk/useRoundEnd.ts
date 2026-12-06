import { useEffect, useRef, useState } from 'react'
import type { User } from '../../core/types'
import type { RoundControls } from './LevelGame'
import type { LevelChange } from './progression'
import { toResults } from './winners'

interface RoundState {
  finished: boolean
  scores: Record<number, number>
  progress: number[]
  mistakesBy: number[]
}

/**
 * Rundenende für Stufen-Spiele – genau einmal: Ergebnis speichern (Sterne) und Stufen anpassen.
 * Liefert die Stufen-Änderungen für den Siegerbildschirm.
 */
export function useRoundEnd(users: User[], game: RoundState, controls: Pick<RoundControls, 'onFinish' | 'onRoundEnd'>): LevelChange[] {
  const [changes, setChanges] = useState<LevelChange[]>([])
  const reported = useRef(false)
  const { onFinish, onRoundEnd } = controls

  useEffect(() => {
    if (!game.finished || reported.current) return
    reported.current = true
    onFinish(toResults(users, game.scores))
    const stats = users.map((u, i) => ({ userId: u.id, solved: game.progress[i], mistakes: game.mistakesBy[i] }))
    // Einmalig beim Rundenende; danach ändert sich nichts mehr.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChanges(onRoundEnd(stats))
  }, [game.finished, game.scores, game.progress, game.mistakesBy, users, onFinish, onRoundEnd])

  return changes
}
