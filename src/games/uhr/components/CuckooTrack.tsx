import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { playSound } from '../../../core/sound'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import styles from './CuckooTrack.module.css'

interface Props {
  player: User
  progress: number
  goal: number
}

/**
 * Fortschritt als eigene Kuckucksuhr: jede richtige Antwort lässt den Vogel herausspringen
 * und zieht das Tannenzapfen-Gewicht ein Stück hoch – oben angekommen ist die Runde geschafft.
 */
export function CuckooTrack({ player, progress, goal }: Props) {
  const ratio = Math.min(1, progress / goal)
  const last = useRef(progress)
  useEffect(() => {
    if (progress <= last.current) return
    last.current = progress
    const t = window.setTimeout(() => playSound('cuckoo'), 280)
    return () => window.clearTimeout(t)
  }, [progress])

  return (
    <div className={styles.track} style={{ '--pc': player.color, '--ratio': ratio } as CSSProperties}
      role="img" aria-label={`${player.name}: ${progress} von ${goal}`}>
      <div className={styles.house}>
        <svg viewBox="0 0 100 104" aria-hidden>
          <path d="M50 2 L98 40 L88 40 L88 100 L12 100 L12 40 L2 40 Z" fill="#8a5a34" />
          <path d="M50 2 L98 40 L86 44 L50 16 L14 44 L2 40 Z" fill="#5b3a22" />
          <path d="M20 96 q30 -10 60 0" stroke="#4f8a3a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="66" r="20" fill="#fffaf0" stroke="#e2a93b" strokeWidth="3" />
          <path d="M50 66 L50 52 M50 66 L60 70" stroke="#2b2250" strokeWidth="3" strokeLinecap="round" />
          <rect x="40" y="22" width="20" height="18" rx="9" fill="#2b2250" />
        </svg>
        {progress > 0 && <span key={progress} className={styles.bird} aria-hidden>🐦</span>}
        {progress > 0 && <span key={`b${progress}`} className={styles.bubble} aria-hidden>Kuckuck!</span>}
      </div>
      <div className={styles.shaft}>
        <span className={styles.chain} aria-hidden />
        <span className={styles.weight} aria-hidden />
        <span className={styles.pendulum} aria-hidden />
      </div>
      <div className={styles.base}>
        <Avatar user={player} size={40} />
        <span className={styles.count}>{progress}/{goal}</span>
      </div>
    </div>
  )
}
