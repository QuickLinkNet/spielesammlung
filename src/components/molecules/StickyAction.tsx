import type { ReactNode } from 'react'
import styles from './StickyAction.module.css'

/** Hauptknopf einer Einstellungs-Seite, unten angeheftet. */
export function StickyAction({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>
}
