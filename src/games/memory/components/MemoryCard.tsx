import { memo } from 'react'
import type { MemoryCard as Card } from '../model/types'
import styles from './MemoryCard.module.css'

interface Props {
  card: Card
  index: number
  faceUp: boolean
  ownerColor?: string
  disabled: boolean
  onFlip: (index: number) => void
}

const same = (a: Props, b: Props) =>
  a.card.face === b.card.face && a.card.matchedBy === b.card.matchedBy && a.index === b.index
  && a.faceUp === b.faceUp && a.ownerColor === b.ownerColor && a.disabled === b.disabled && a.onFlip === b.onFlip

export const MemoryCard = memo(function MemoryCard({ card, index, faceUp, ownerColor, disabled, onFlip }: Props) {
  const matched = card.matchedBy !== null
  return (
    <button
      type="button"
      className={`${styles.card} ${faceUp ? styles.up : ''} ${matched ? styles.matched : ''}`}
      onClick={() => !disabled && !faceUp && onFlip(index)}
      aria-label={faceUp && card.face ? card.face : `Karte ${index + 1}, verdeckt`}
      aria-disabled={disabled || faceUp}
    >
      <span className={styles.inner}>
        <span className={styles.back} />
        <span className={styles.front} style={matched && ownerColor ? { borderColor: ownerColor } : undefined}>
          {card.face}
        </span>
      </span>
    </button>
  )
}, same)
