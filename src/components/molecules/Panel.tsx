import type { ReactNode } from 'react'
import styles from './Panel.module.css'

/** Weiße Karte mit Überschrift – Grundbaustein für Verwaltungs-Abschnitte. */
export function Panel({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        {actions}
      </header>
      {children}
    </section>
  )
}
