import { useEffect, useState } from 'react'
import { speak } from '../../../core/speech'
import type { User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { SpeakButton } from '../../../components/atoms/SpeakButton'
import { TaskFrame } from '../../../components/organisms/TaskFrame'
import type { TurnPhase } from '../../sdk/useTurnRound'
import type { ClockLevel } from '../model/levels'
import type { ClockTask } from '../model/tasks'
import { keyOf, nudge, parseKey, sameTime, sayTime } from '../model/time'
import type { Time } from '../model/time'
import { ClockFace } from './ClockFace'
import { DragClock } from './DragClock'
import { TimeChoices } from './TimeChoices'
import styles from './Clock.module.css'

interface Props {
  player: User
  level: ClockLevel
  task: ClockTask
  phase: TurnPhase
  picked: string | null
  onAnswer: (key: string) => void
}

const PRAISE = ['Super!', 'Toll!', 'Klasse!', 'Richtig!', 'Spitze!', 'Genau!']
/** Dreh-Uhr startet bei 6 Uhr (beide Zeiger gut sichtbar, nicht übereinander) – außer genau das ist gesucht. */
const startFor = (t: Time): Time => (sameTime(t, { h: 6, m: 0 }) ? { h: 3, m: 0 } : { h: 6, m: 0 })

/** Eine Uhr-Aufgabe (bekommt pro Aufgabe einen neuen key = frischer Zustand). */
export function ClockTaskCard({ player, level, task, phase, picked, onAnswer }: Props) {
  const say = sayTime(task.time)
  const [setTo, setSetTo] = useState<Time>(() => startFor(task.time))
  const question = task.kind === 'read' ? 'Wie spät ist es?' : task.kind === 'pick' ? `Welche Uhr zeigt ${say}?` : `Stell die Uhr auf ${say}!`

  // Vorlesen: Frage bei neuer Aufgabe, Lösung nach der Antwort – lesen muss niemand können.
  useEffect(() => { speak(question) }, [question])
  useEffect(() => {
    if (phase === 'right') speak(`${PRAISE[task.time.h % PRAISE.length]} ${say}`)
    if (phase === 'wrong') speak(`Fast! Es ist ${say}`)
  }, [phase, say, task.time.h])

  const praise = `${PRAISE[task.time.h % PRAISE.length]} ${task.activity.emoji} ${task.activity.text}!`
  const text = phase === 'right' ? (task.kind === 'read' ? `${praise} Es ist ${say}.` : praise) : `Fast! Richtig ist ${say} (${task.answer}).`
  const answers = task.kind === 'set' ? (
    <div className={styles.setRow}>
      <button type="button" className={styles.nudge} aria-label="Zurück drehen" disabled={phase !== 'ask'}
        onClick={() => setSetTo((t) => nudge(t, level.step, -1))}>↺</button>
      <Button size="lg" color="var(--color-success)" disabled={phase !== 'ask'} onClick={() => onAnswer(keyOf(setTo))}>
        Fertig ✓
      </Button>
      <button type="button" className={styles.nudge} aria-label="Vor drehen" disabled={phase !== 'ask'}
        onClick={() => setSetTo((t) => nudge(t, level.step, 1))}>↻</button>
    </div>
  ) : (
    <TimeChoices choices={task.choices} answer={task.answer} picked={picked} phase={phase} step={level.step}
      look={task.kind === 'read' ? 'words' : 'clocks'} onAnswer={onAnswer} />
  )

  return (
    <TaskFrame color={player.color} feedback={{ phase, text }} answers={answers}>
      {task.kind !== 'read' && (
        <p className={styles.activity}><span aria-hidden>{task.activity.emoji}</span>{task.activity.text} um …</p>
      )}
      <div className={styles.question}>
        <h2>{task.kind === 'read' ? question : <>{task.kind === 'pick' ? 'Welche Uhr zeigt' : 'Stell die Uhr auf'} <span className={styles.say}>{say}</span>{task.kind === 'pick' ? '?' : '!'}</>}</h2>
        {task.kind !== 'read' && <span className={styles.chip}>{task.answer}</span>}
        <SpeakButton text={question} />
      </div>
      {task.kind === 'read' && (
        <div className={styles.big}><ClockFace time={task.time} minuteLabels={level.minuteLabels} /></div>
      )}
      {task.kind === 'set' && (
        <>
          <DragClock value={setTo}step={level.step} minuteLabels={level.minuteLabels} disabled={phase !== 'ask'}
            ghost={phase === 'wrong' ? task.time : null} onChange={setSetTo} />
          <p className={styles.legend}><b>Rot</b> = Stunde · <b>Blau</b> = Minute{level.step >= 60 ? ' (bleibt oben)' : ''}</p>
        </>
      )}
      {picked && phase === 'wrong' && task.kind === 'set' && <span className={styles.digital}>Du hattest {sayTime(parseKey(picked))}</span>}
    </TaskFrame>
  )
}
