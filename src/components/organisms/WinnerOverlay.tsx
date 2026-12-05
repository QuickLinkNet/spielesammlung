import { useState } from 'react'
import type { ReactNode } from 'react'
import styles from './WinnerOverlay.module.css'

const COLORS = ['#ff6b9a', '#3b9dff', '#3bd6a6', '#ffb020', '#9b6bff', '#ff7a45']

function makeConfetti() {
  return Array.from({ length: 60 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2.5 + Math.random() * 2,
    color: COLORS[i % COLORS.length],
  }))
}

/** Siegerbildschirm mit Konfetti. */
export function WinnerOverlay({ children }: { children: ReactNode }) {
  const [pieces] = useState(makeConfetti)
  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      {pieces.map((p, i) => (
        <span key={i} className={styles.confetti} aria-hidden
          style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }} />
      ))}
      <div className={styles.card}>{children}</div>
    </div>
  )
}
