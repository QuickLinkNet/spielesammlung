import { useState } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import { Button } from '../../../components/atoms/Button'
import type { Word } from '../model/words'
import styles from './Snow.module.css'

interface Props {
  choices: Word[]
  /** Neue Auswahl würfeln */
  onShuffle: () => void
  onPick: (word: Word) => void
  busy?: boolean
}

/** Wer sich ein Wort ausdenkt, wählt ein Bild – das Wort steht darunter (und wird vorgelesen). */
export function WordChoice({ choices, onShuffle, onPick, busy }: Props) {
  const [picked, setPicked] = useState<Word | null>(null)
  const select = (w: Word) => {
    playSound('pop')
    speak(w.word.toLowerCase())
    setPicked(w)
  }
  return (
    <div className={styles.choice}>
      <h2>Such dir ein geheimes Wort aus 🤫</h2>
      <ul className={styles.cards}>
        {choices.map((w) => (
          <li key={w.word}>
            <button type="button" className={`${styles.card} ${picked?.word === w.word ? styles.picked : ''}`} onClick={() => select(w)}>
              <span className={styles.cardEmoji} aria-hidden>{w.emoji}</span>
              <b>{w.word}</b>
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.row}>
        <Button variant="soft" onClick={onShuffle}>🎲 Andere Wörter</Button>
        <Button size="lg" color="var(--color-success)" disabled={!picked || busy} onClick={() => picked && onPick(picked)}>
          Das nehme ich! ✔
        </Button>
      </div>
    </div>
  )
}
