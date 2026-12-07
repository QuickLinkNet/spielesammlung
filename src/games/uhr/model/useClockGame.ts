import { useCallback } from 'react'
import type { LevelConfig } from '../../sdk/LevelSetup'
import { useTurnRound } from '../../sdk/useTurnRound'
import { findLevel } from './levels'
import type { LevelId } from './levels'
import { makeTask } from './tasks'
import type { ClockTask } from './tasks'
import { parseKey, sameTime } from './time'

export type ClockConfig = LevelConfig<LevelId>
type ClockPlayer = ClockConfig['players'][number]

const nextTask = (p: ClockPlayer, previous: ClockTask | null) => makeTask(findLevel(p.level).step, previous)

/**
 * Uhr-Profi: eine Aufgabe nach der anderen auf der eigenen Stufe.
 * Richtig = der Kuckuck ruft, falsch = die richtige Uhrzeit wird gezeigt (Geister-Zeiger) und vorgelesen.
 */
export function useClockGame({ players, goal }: ClockConfig) {
  const round = useTurnRound({ players, goal, makeTask: nextTask, showRightMs: 1700, showWrongMs: 3400 })
  const { task, resolve } = round
  const answer = useCallback((key: string) => resolve(sameTime(parseKey(key), task.time), key), [task, resolve])
  // Jede Aufgabe endet mit +1 richtig oder +1 Fehler – die Summe zählt die Aufgaben (frischer key je Aufgabe).
  // Während der Auflösung zählt die gerade beantwortete noch mit, sonst würde die Karte zu früh neu starten.
  const answered = round.progress.reduce((a, b) => a + b, 0) + round.mistakes
  const taskNo = round.phase === 'ask' ? answered : answered - 1
  return { ...round, picked: typeof round.picked === 'string' ? round.picked : null, answer, taskNo }
}
