import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import type { RocketLevel } from '../model/levels'
import type { Task } from '../model/tasks'
import { AnswerGrid } from '../../../components/molecules/AnswerGrid'
import { TaskFrame } from '../../../components/organisms/TaskFrame'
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
  const text = phase === 'right' ? `${PRAISE[task.answer % PRAISE.length]} 🚀` : `Fast! Richtig ist ${task.answer}.`
  return (
    <TaskFrame color={player.color} feedback={{ phase, text }}
      answers={<AnswerGrid choices={task.choices} answer={task.answer} picked={picked} phase={phase} onAnswer={onAnswer} />}>
      <h2 className={`${styles.question} ${counting ? styles.small : ''}`} style={{ '--pc': player.color } as CSSProperties}>
        {task.question}{!counting && <> = <span className={styles.slot}>{phase === 'ask' ? '?' : task.answer}</span></>}
      </h2>
      <div className={styles.visualArea}>{showVisual && <CountVisual visual={task.visual} />}</div>
    </TaskFrame>
  )
}
