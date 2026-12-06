import type { ReactNode } from 'react'
import { MAX_VISUAL_ITEMS } from '../model/tasks'
import type { Visual } from '../model/tasks'
import styles from './CountVisual.module.css'

/** Zum Abzählen: Fünfer-Päckchen sind für Kinder leichter zu erfassen als lange Reihen. */
function Bundle({ emoji, count, crossedFrom = Infinity, tone }: { emoji: string; count: number; crossedFrom?: number; tone?: 'a' | 'b' }) {
  const items: ReactNode[] = []
  for (let i = 0; i < count; i++) {
    items.push(<span key={i} className={`${styles.item} ${i >= crossedFrom ? styles.crossed : ''}`}>{emoji}</span>)
  }
  const fives: ReactNode[] = []
  for (let i = 0; i < items.length; i += 5) fives.push(<span key={i} className={styles.five}>{items.slice(i, i + 5)}</span>)
  return <span className={`${styles.bundle} ${tone ? styles[tone] : ''}`}>{fives}</span>
}

export function CountVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'count':
      return <div className={styles.visual} aria-hidden><Bundle emoji={visual.emoji} count={visual.count} /></div>
    case 'plus':
      return (
        <div className={styles.visual} aria-hidden>
          <Bundle emoji={visual.emoji} count={visual.a} tone="a" />
          <span className={styles.sign}>+</span>
          <Bundle emoji={visual.emoji} count={visual.b} tone="b" />
        </div>
      )
    case 'minus':
      return <div className={styles.visual} aria-hidden><Bundle emoji={visual.emoji} count={visual.a} crossedFrom={visual.a - visual.b} /></div>
    case 'groups':
      if (visual.groups * visual.size > MAX_VISUAL_ITEMS) return null
      return (
        <div className={styles.visual} aria-hidden>
          {Array.from({ length: visual.groups }, (_, i) => <Bundle key={i} emoji={visual.emoji} count={visual.size} tone={i % 2 ? 'b' : 'a'} />)}
        </div>
      )
  }
}
