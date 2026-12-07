import type { CSSProperties } from 'react'
import { playSound } from '../../../core/sound'
import { TOOLS } from '../model/catalog'
import type { ToolId } from '../model/catalog'
import styles from './Toolbar.module.css'

interface Props {
  selected: ToolId
  color: string
  onSelect: (tool: ToolId) => void
}

/** Baukasten unten: große Knöpfe mit Bild, Name klein darunter (Lesen nicht nötig). */
export function Toolbar({ selected, color, onSelect }: Props) {
  return (
    <nav className={styles.bar} aria-label="Baukasten" style={{ '--pc': color } as CSSProperties}>
      {TOOLS.map((t) => (
        <button key={t.id} type="button" className={`${styles.tool} ${t.id === selected ? styles.on : ''}`}
          aria-pressed={t.id === selected} onClick={() => { playSound('pop'); onSelect(t.id) }}>
          <span className={styles.emoji} aria-hidden>{t.emoji}</span>
          <span className={styles.label}>{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
