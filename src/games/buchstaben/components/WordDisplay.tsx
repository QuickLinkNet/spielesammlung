import styles from './WordDisplay.module.css'

interface Props {
  word: string
  /** Position der Lücke; null = ganzes Wort zeigen */
  gap: number | null
  /** Was in der Lücke steht (nach der Antwort) */
  filled?: string | null
  state?: 'ask' | 'right' | 'wrong'
}

/** Wort als Buchstaben-Kacheln, eine davon als Lücke. */
export function WordDisplay({ word, gap, filled = null, state = 'ask' }: Props) {
  return (
    <div className={styles.word} aria-label={gap === null || state !== 'ask' ? word : `${word.slice(0, gap)} Lücke ${word.slice(gap + 1)}`}>
      {word.split('').map((letter, i) => {
        if (i !== gap) return <span key={i} className={styles.tile} aria-hidden>{letter}</span>
        const shown = state === 'ask' ? (filled ?? '?') : word[i]
        return <span key={i} className={`${styles.tile} ${styles.gap} ${state !== 'ask' ? styles[state] : ''}`} aria-hidden>{shown}</span>
      })}
    </div>
  )
}
