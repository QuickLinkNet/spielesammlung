import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import type { RocketLevel } from '../model/levels'
import type { Task } from '../model/tasks'
import { AnswerGrid } from '../../../components/molecules/AnswerGrid'
import type { TurnPhase } from '../../sdk/useTurnRound'
import { CountVisual } from './CountVisual'
import styles from './TaskCard.module.css'

interface Props {
  player: User
  level: RocketLevel
  task: Task
  phase: TurnPhase
  picked: number | null
  onAnswer: (value: number) => void
}

const PRAISE = ['Super!', 'Toll!', 'Klasse!', 'Richtig!', 'Spitze!']

export function TaskCard({ player, level, task, phase, picked, onAnswer }: Props) {
  const showVisual = level.visual === 'always' || phase === 'wrong'
  const counting = task.visual.kind === 'count'
  return (
    <section className={styles.card} style={{ '--pc': player.color } as CSSProperties} aria-live="polite">
      <h2 className={`${styles.question} ${counting ? styles.small : ''}`}>
        {task.question}{!counting && <> = <span className={styles.slot}>{phase === 'ask' ? '?' : task.answer}</span></>}
      </h2>
      <div className={styles.visualArea}>{showVisual && <CountVisual visual={task.visual} />}</div>
      <p className={`${styles.feedback} ${phase !== 'ask' ? styles[phase] : ''}`} role="status">
        {phase === 'right' && `${PRAISE[task.answer % PRAISE.length]} 🚀`}
        {phase === 'wrong' && `Fast! Richtig ist ${task.answer}.`}
      </p>
      <AnswerGrid choices={task.choices} answer={task.answer} picked={picked} phase={phase} onAnswer={onAnswer} />
    </section>
  )
}
