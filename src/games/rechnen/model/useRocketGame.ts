import { useCallback } from 'react'
import { useTurnRound } from '../../sdk/useTurnRound'
import { makeTask } from './tasks'
import type { Task } from './tasks'
import type { RocketConfig, RocketPlayer } from './types'

const nextTask = (p: RocketPlayer, previous: Task | null) => makeTask(p.level, previous)

/**
 * Rechen-Rakete: 1–2 Spieler abwechselnd, jeder auf seiner Stufe.
 * Pro Aufgabe ein Versuch – richtig bringt die Rakete eine Stufe höher, falsch zeigt die Lösung.
 */
export function useRocketGame({ players, goal }: RocketConfig) {
  const round = useTurnRound({ players, goal, makeTask: nextTask })
  const { task, resolve } = round
  const answer = useCallback((value: number) => resolve(value === task.answer, value), [task, resolve])
  return { ...round, picked: typeof round.picked === 'number' ? round.picked : null, answer }
}
