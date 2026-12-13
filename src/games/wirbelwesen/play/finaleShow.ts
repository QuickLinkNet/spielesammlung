import { TIMING } from '../config/balance'
import { finalePlates } from '../model/finale'
import type { MatchState, OverReason, Plate, Side } from '../model/types'
import type { DriverEvent } from './driver'

/** Boccia-Finale läuft (nach dem Schlussgong): Stand, noch auszuzählende Platten (null = noch nicht begonnen), Timer geplant? */
export interface FinaleShow {
  winner: Side
  reason: OverReason
  total: [number, number]
  queue: { plate: Plate; side: Side }[] | null
  busy: boolean
  done: boolean
}

export const newFinale = (winner: Side, reason: OverReason, score: readonly number[]): FinaleShow =>
  ({ winner, reason, total: [score[0], score[1]], queue: null, busy: false, done: false })

/** Was die Show vom Steuerer braucht: Partie, Timer (wird bei stop gelöscht), Ereignis melden (+ neu zeichnen). */
export interface FinaleHost {
  state(): MatchState
  later(ms: number, fn: () => void): number
  emit(e: DriverEvent): void
}

/**
 * Boccia-Finale als Show: Gong klingt aus → jede zählende Platte nacheinander (Ereignis count) → finaleDone (Siegerbildschirm).
 * Die Platten werden erst nach dem Gong bestimmt (online kann bis dahin noch der gesendete Endstand übernommen sein).
 */
export function finaleStep(f: FinaleShow | null, host: FinaleHost): void {
  if (!f || f.busy || f.done) return
  f.busy = true
  const { gong, step, end } = TIMING.finale
  host.later(f.queue === null ? gong : f.queue.length ? step : end, () => {
    f.busy = false
    if (f.queue === null) f.queue = finalePlates(host.state())
    const next = f.queue.shift()
    if (next) {
      f.total[next.side]++
      host.emit({ type: 'count', plate: next.plate, side: next.side, total: [f.total[0], f.total[1]] })
    } else {
      f.done = true
      host.emit({ type: 'finaleDone', winner: f.winner, reason: f.reason })
    }
    finaleStep(f, host)
  })
}
