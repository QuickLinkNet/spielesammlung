import type { User } from '../../../core/types'
import { AnswerGrid } from '../../../components/molecules/AnswerGrid'
import { TaskFrame } from '../../../components/organisms/TaskFrame'
import type { TurnPhase } from '../../sdk/useTurnRound'
import type { PatternLevel } from '../model/levels'
import type { Item, PatternTask } from '../model/tasks'
import { PatternRow } from './PatternRow'

interface Props {
  player: User
  level: PatternLevel
  task: PatternTask
  phase: TurnPhase
  picked: Item | null
  onAnswer: (value: Item) => void
}

const PRAISE = ['Super!', 'Toll!', 'Klasse!', 'Richtig!', 'Spitze!']

function explanation(task: PatternTask): string {
  if (task.step !== null) return `Immer ${task.step > 0 ? 'plus' : 'minus'} ${Math.abs(task.step)} – richtig ist ${task.answer}.`
  return `Schau, der Baustein wiederholt sich – richtig ist ${task.answer}.`
}

export function PatternCard({ player, level, task, phase, picked, onAnswer }: Props) {
  const text = phase === 'right' ? `${PRAISE[task.items.length % PRAISE.length]} Eine neue Perle! 💎` : explanation(task)
  return (
    <TaskFrame color={player.color} hint={level.hint} feedback={{ phase, text }}
      answers={<AnswerGrid choices={task.choices} answer={task.answer} picked={picked} phase={phase} onAnswer={onAnswer} />}>
      <PatternRow task={task} phase={phase} />
    </TaskFrame>
  )
}
