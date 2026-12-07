import { useCallback, useEffect, useReducer, useRef } from 'react'
import { useDuel } from '../../core/duel/context'
import { playSound } from '../../core/sound'
import type { User } from '../../core/types'

/**
 * Gemeinsamer Rundenablauf für Aufgaben-Spiele am selben Gerät (Rechen-Rakete, Buchstaben-Zoo …):
 *  - Spieler wechseln sich ab, jeder bekommt Aufgaben auf seiner Stufe
 *  - richtig = +1 Fortschritt, falsch = Lösung zeigen; danach automatisch weiter
 *  - faires Ende: erst wenn alle gleich oft dran waren und jemand das Ziel erreicht hat
 *  - im Online-Duell (DuelContext): jede Antwort geht an den Server, ist jemand am Ziel, endet die Runde
 */
export type TurnPhase = 'ask' | 'right' | 'wrong'
export type Picked = string | number | null

export interface TurnOptions<P extends { user: User }, T> {
  players: P[]
  goal: number
  /** Neue Aufgabe für einen Spieler; previous = seine letzte (nicht direkt wiederholen) */
  makeTask: (player: P, previous: T | null) => T
  showRightMs?: number
  showWrongMs?: number
}

interface State<T> {
  turn: number
  task: T
  phase: TurnPhase
  picked: Picked
  lastTasks: (T | null)[]
  /** Richtig gelöste Aufgaben je Spieler (z. B. für gesammelte Tiere) */
  solved: T[][]
  mistakes: number[]
  finished: boolean
}

type Action<T> =
  | { type: 'resolve'; correct: boolean; picked: Picked }
  | { type: 'slip' }
  | { type: 'next'; goal: number; makeNext: (turn: number, previous: T | null) => T }

const bump = (list: number[], index: number) => list.map((v, i) => (i === index ? v + 1 : v))

function reducer<T>(s: State<T>, a: Action<T>): State<T> {
  if (s.finished) return s
  if (a.type === 'resolve') {
    if (s.phase !== 'ask') return s
    return {
      ...s,
      picked: a.picked,
      phase: a.correct ? 'right' : 'wrong',
      solved: a.correct ? s.solved.map((list, i) => (i === s.turn ? [...list, s.task] : list)) : s.solved,
      mistakes: a.correct ? s.mistakes : bump(s.mistakes, s.turn),
    }
  }
  if (a.type === 'slip') return s.phase === 'ask' ? { ...s, mistakes: bump(s.mistakes, s.turn) } : s
  if (s.phase === 'ask') return s
  const endOfCycle = s.turn === s.solved.length - 1
  if (endOfCycle && s.solved.some((list) => list.length >= a.goal)) return { ...s, finished: true }
  const turn = (s.turn + 1) % s.solved.length
  const lastTasks = s.lastTasks.map((t, i) => (i === s.turn ? s.task : t))
  return { ...s, turn, lastTasks, phase: 'ask', picked: null, task: a.makeNext(turn, lastTasks[turn]) }
}

export function useTurnRound<P extends { user: User }, T>({ players, goal, makeTask, showRightMs = 1100, showWrongMs = 2800 }: TurnOptions<P, T>) {
  const [state, dispatch] = useReducer(reducer<T>, null, (): State<T> => ({
    turn: 0,
    task: makeTask(players[0], null),
    phase: 'ask',
    picked: null,
    lastTasks: players.map(() => null),
    solved: players.map(() => []),
    mistakes: players.map(() => 0),
    finished: false,
  }))
  const duel = useDuel()
  const finished = state.finished || (duel?.over ?? false)
  // Immer die aktuellen Optionen nutzen, ohne den Timer bei jedem Render neu zu starten.
  const opts = useRef({ players, makeTask, duel })
  useEffect(() => { opts.current = { players, makeTask, duel } })

  useEffect(() => {
    if (state.phase === 'ask') return
    playSound(state.phase)
    opts.current.duel?.report(state.phase === 'right')
  }, [state.phase])

  useEffect(() => {
    if (state.phase === 'ask' || finished) return
    const makeNext = (turn: number, previous: T | null) => opts.current.makeTask(opts.current.players[turn], previous)
    const timer = window.setTimeout(() => dispatch({ type: 'next', goal, makeNext }), state.phase === 'right' ? showRightMs : showWrongMs)
    return () => window.clearTimeout(timer)
  }, [state.phase, finished, goal, showRightMs, showWrongMs])

  /** Aufgabe ist entschieden (ein Versuch). */
  const resolve = useCallback((correct: boolean, picked: Picked = null) => dispatch({ type: 'resolve', correct, picked }), [])
  /** Fehlgriff zählen, ohne die Aufgabe zu beenden (z. B. falscher Buchstabe beim Wortbauen). */
  const slip = useCallback(() => dispatch({ type: 'slip' }), [])

  const scores: Record<number, number> = {}
  players.forEach((p, i) => { scores[p.user.id] = state.solved[i].length })

  return {
    current: players[state.turn],
    task: state.task,
    phase: state.phase,
    picked: state.picked,
    progress: state.solved.map((list) => list.length),
    solved: state.solved,
    mistakes: state.mistakes.reduce((x, y) => x + y, 0),
    mistakesBy: state.mistakes,
    scores,
    finished,
    resolve,
    slip,
  }
}
