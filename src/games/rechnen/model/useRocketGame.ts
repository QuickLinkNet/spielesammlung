import { useCallback, useEffect, useReducer } from 'react'
import { makeTask } from './tasks'
import type { Task } from './tasks'
import type { RocketConfig, RocketPhase } from './types'

export const SHOW_RIGHT_MS = 1100
export const SHOW_WRONG_MS = 2800

interface State {
  turn: number
  task: Task
  phase: RocketPhase
  picked: number | null
  /** Letzte Aufgabe je Spieler – damit niemand dieselbe zweimal hintereinander bekommt */
  lastTasks: (Task | null)[]
  progress: number[]
  mistakes: number[]
  finished: boolean
}

type Action =
  | { type: 'answer'; value: number }
  | { type: 'next'; goal: number; makeNext: (turn: number, previous: Task | null) => Task }

function reducer(s: State, a: Action): State {
  if (a.type === 'answer') {
    if (s.phase !== 'ask' || s.finished) return s
    const right = a.value === s.task.answer
    return {
      ...s,
      picked: a.value,
      phase: right ? 'right' : 'wrong',
      progress: right ? s.progress.map((p, i) => (i === s.turn ? p + 1 : p)) : s.progress,
      mistakes: right ? s.mistakes : s.mistakes.map((m, i) => (i === s.turn ? m + 1 : m)),
    }
  }
  if (s.phase === 'ask') return s
  // Fair für alle: Schluss erst, wenn jeder gleich oft dran war und jemand das Ziel erreicht hat.
  const endOfCycle = s.turn === s.progress.length - 1
  if (endOfCycle && s.progress.some((p) => p >= a.goal)) return { ...s, finished: true }
  const turn = (s.turn + 1) % s.progress.length
  const lastTasks = s.lastTasks.map((t, i) => (i === s.turn ? s.task : t))
  return { ...s, turn, lastTasks, phase: 'ask', picked: null, task: a.makeNext(turn, lastTasks[turn]) }
}

/**
 * Rechen-Rakete am selben Gerät: 1–2 Spieler abwechselnd, jeder auf seiner Stufe.
 * Pro Aufgabe ein Versuch – richtig bringt die Rakete eine Stufe höher, falsch zeigt die Lösung.
 */
export function useRocketGame({ players, goal }: RocketConfig) {
  const [state, dispatch] = useReducer(reducer, players, (ps): State => ({
    turn: 0,
    task: makeTask(ps[0].level),
    phase: 'ask',
    picked: null,
    lastTasks: ps.map(() => null),
    progress: ps.map(() => 0),
    mistakes: ps.map(() => 0),
    finished: false,
  }))

  useEffect(() => {
    if (state.phase === 'ask' || state.finished) return
    const makeNext = (turn: number, previous: Task | null) => makeTask(players[turn].level, previous)
    const timer = window.setTimeout(() => dispatch({ type: 'next', goal, makeNext }), state.phase === 'right' ? SHOW_RIGHT_MS : SHOW_WRONG_MS)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.finished, players, goal])

  const answer = useCallback((value: number) => dispatch({ type: 'answer', value }), [])

  const scores: Record<number, number> = {}
  players.forEach((p, i) => { scores[p.user.id] = state.progress[i] })

  return {
    current: players[state.turn],
    task: state.task,
    phase: state.phase,
    picked: state.picked,
    progress: state.progress,
    mistakes: state.mistakes.reduce((a, b) => a + b, 0),
    scores,
    finished: state.finished,
    answer,
  }
}
