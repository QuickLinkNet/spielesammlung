import type { ReactNode } from 'react'
import styles from './PageLayout.module.css'

interface Props {
  header?: ReactNode
  children: ReactNode
  /** narrow = Formulare/Verwaltung, full = Spielbrett füllt den Bildschirm */
  width?: 'normal' | 'narrow' | 'full'
  center?: boolean
}

/** Seitenrahmen mit sicheren Rändern (Notch) und einheitlicher Breite. */
export function PageLayout({ header, children, width = 'normal', center = false }: Props) {
  return (
    <main className={`${styles.page} ${styles[width]} ${center ? styles.center : ''}`}>
      {header}
      <div className={styles.content}>{children}</div>
    </main>
  )
}
