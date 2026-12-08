import type { CSSProperties } from 'react'
import type { Gesture } from '../types'
import type { HandPath, Rect } from './useTargetRect'
import styles from './Spotlight.module.css'

interface Props {
  rect: Rect | null
  gesture?: Gesture
  path: HandPath | null
  /** Tipp läuft gerade: Hand zeigt es deutlicher (größer, langsamer) */
  tip: boolean
}

/**
 * Hervorhebung über dem Spiel: Rest abgedunkelt, Puls-Ring ums Ziel, Geister-Hand macht die Geste vor.
 * Lässt alle Finger durch (pointer-events: none) – das Kind bedient das echte Spiel darunter.
 */
export function Spotlight({ rect, gesture, path, tip }: Props) {
  if (!rect) return null
  const hole: CSSProperties = { left: rect.x, top: rect.y, width: rect.w, height: rect.h }
  const hand = path && gesture ? ({
    '--fx': `${path.from.x}px`, '--fy': `${path.from.y}px`, '--tx': `${path.to.x}px`, '--ty': `${path.to.y}px`,
  } as CSSProperties) : null
  return (
    <div className={styles.layer} aria-hidden>
      <div className={styles.hole} style={hole} />
      <div className={styles.ring} style={hole} />
      {hand && (
        <div className={`${styles.hand} ${styles[gesture!]} ${tip ? styles.slow : ''}`} style={hand}>
          <span className={styles.finger}>👆</span>
        </div>
      )}
    </div>
  )
}
