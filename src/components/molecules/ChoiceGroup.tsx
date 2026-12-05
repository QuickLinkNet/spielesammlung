import type { ReactNode } from 'react'
import styles from './ChoiceGroup.module.css'

export interface Choice<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

interface Props<T extends string> {
  title: string
  choices: Choice<T>[]
  /** Einfachauswahl: ein Wert · Mehrfachauswahl: Liste */
  selected: T | T[]
  onSelect: (value: T) => void
}

/** Große Auswahlkacheln mit Überschrift (z. B. Karten-Thema, Schwierigkeit). */
export function ChoiceGroup<T extends string>({ title, choices, selected, onSelect }: Props<T>) {
  const isOn = (v: T) => (Array.isArray(selected) ? selected.includes(v) : selected === v)
  const multi = Array.isArray(selected)
  return (
    <section className={styles.group} aria-label={title}>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.options} role={multi ? 'group' : 'radiogroup'}>
        {choices.map((c) => (
          <button
            key={c.value}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={isOn(c.value)}
            className={`${styles.option} ${isOn(c.value) ? styles.active : ''}`}
            onClick={() => onSelect(c.value)}
          >
            {c.icon !== undefined && <span className={styles.icon}>{c.icon}</span>}
            <span>{c.label}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
