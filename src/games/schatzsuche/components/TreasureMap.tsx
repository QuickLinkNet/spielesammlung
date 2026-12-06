import type { ReactNode } from 'react'
import { LETTERS, SIZE, coord } from '../model/map'
import styles from './TreasureMap.module.css'

interface Props {
  /** Inhalt je Feld; null = noch unentdeckt */
  render: (cell: number) => ReactNode
  /** Antippbar? */
  canTap: (cell: number) => boolean
  onTap: (cell: number) => void
  highlight?: number | null
}

/** Schatzkarte mit Buchstaben oben und Zahlen links – Koordinaten lernen nebenbei. */
export function TreasureMap({ render, canTap, onTap, highlight }: Props) {
  return (
    <div className={styles.map}>
      <span />
      {[...LETTERS].map((l) => <span key={l} className={styles.axis}>{l}</span>)}
      {Array.from({ length: SIZE }, (_, r) => [
        <span key={`r${r}`} className={styles.axis}>{r + 1}</span>,
        ...Array.from({ length: SIZE }, (_, c) => {
          const cell = r * SIZE + c
          const content = render(cell)
          return (
            <button key={cell} type="button" disabled={!canTap(cell)} onClick={() => onTap(cell)} aria-label={coord(cell)}
              className={`${styles.cell} ${content !== null ? styles.open : ''} ${highlight === cell ? styles.last : ''}`}>
              {content}
            </button>
          )
        }),
      ])}
    </div>
  )
}
