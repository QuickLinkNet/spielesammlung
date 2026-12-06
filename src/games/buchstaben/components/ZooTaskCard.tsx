import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import type { User } from '../../../core/types'
import { speak } from '../../../core/speech'
import { SpeakButton } from '../../../components/atoms/SpeakButton'
import { AnswerGrid } from '../../../components/molecules/AnswerGrid'
import type { TurnPhase } from '../../sdk/useTurnRound'
import type { ZooLevel } from '../model/levels'
import type { ZooTask } from '../model/tasks'
import { spoken } from '../model/types'
import { LetterBuilder } from './LetterBuilder'
import { WordDisplay } from './WordDisplay'
import styles from './ZooTaskCard.module.css'

interface Props {
  player: User
  level: ZooLevel
  task: ZooTask
  phase: TurnPhase
  picked: string | null
  onAnswer: (letter: string) => void
  onSlip: () => void
  onBuilt: () => void
}

const PRAISE = ['Super!', 'Toll!', 'Klasse!', 'Richtig!', 'Spitze!']

export function ZooTaskCard({ player, level, task, phase, picked, onAnswer, onSlip, onBuilt }: Props) {
  const word = task.word.word
  const name = spoken(word)

  // Für Kinder, die noch nicht lesen: beim Anlaut das Wort gleich vorlesen.
  useEffect(() => {
    if (level.id === 'anlaut') speak(name)
  }, [task, level.id, name])

  useEffect(() => {
    if (phase === 'wrong' && task.kind === 'choice') speak(`${name} – mit ${task.answer}`)
  }, [phase, task, name])

  return (
    <section className={styles.card} style={{ '--pc': player.color } as CSSProperties} aria-live="polite">
      <div className={styles.picture}>
        <span className={styles.emoji} role="img" aria-label={name}>{task.word.emoji}</span>
        <SpeakButton text={name} label={`${name} vorlesen`} />
      </div>
      <p className={styles.hint}>{level.hint}</p>
      {task.kind === 'choice' ? (
        <>
          <WordDisplay word={word} gap={task.gap} filled={picked} state={phase} />
          <Feedback phase={phase} task={task} />
          <AnswerGrid choices={task.choices} answer={task.answer} picked={picked} phase={phase} onAnswer={onAnswer} label="Buchstaben" />
        </>
      ) : (
        <>
          <LetterBuilder key={`${player.id}-${word}`} word={word} tiles={task.tiles} onSlip={onSlip} onDone={onBuilt} disabled={phase !== 'ask'} />
          <Feedback phase={phase} task={task} />
        </>
      )}
    </section>
  )
}

function Feedback({ phase, task }: { phase: TurnPhase; task: ZooTask }) {
  return (
    <p className={`${styles.feedback} ${phase !== 'ask' ? styles[phase] : ''}`} role="status">
      {phase === 'right' && `${PRAISE[task.word.word.length % PRAISE.length]} ${task.word.emoji} zieht in deinen Zoo!`}
      {phase === 'wrong' && task.kind === 'choice' && `Fast! Richtig ist ${task.answer}.`}
    </p>
  )
}
