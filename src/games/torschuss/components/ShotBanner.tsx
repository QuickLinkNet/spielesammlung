import { useState } from 'react'
import type { Outcome } from '../model/shot'
import styles from './ShotBanner.module.css'

const TEXT: Record<Outcome, string> = {
  tor: 'TOR!',
  gehalten: 'Gehalten!',
  pfosten: 'Pfosten!',
  daneben: 'Knapp vorbei!',
}

const COLORS = ['#ff6b9a', '#3b9dff', '#3bd6a6', '#ffb020', '#9b6bff', '#ff7a45']

/** Großes Wort über der Szene; beim Tor mit Konfetti. */
export function ShotBanner({ outcome, bonus }: { outcome: Outcome; bonus: boolean }) {
  const [pieces] = useState(() => Array.from({ length: 28 }, (_, i) => ({
    left: 10 + Math.random() * 80, delay: Math.random() * 0.3, drift: (Math.random() - 0.5) * 120, color: COLORS[i % COLORS.length],
  })))
  const goal = outcome === 'tor'
  return (
    <div className={styles.layer} role="status">
      {goal && pieces.map((p, i) => (
        <span key={i} className={styles.confetti} aria-hidden
          style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}s`, ['--drift' as string]: `${p.drift}px` }} />
      ))}
      <p className={`${styles.word} ${goal ? styles.goal : styles.soft}`}>
        {TEXT[outcome]}{bonus && <span className={styles.extra}> +⭐</span>}
      </p>
    </div>
  )
}
