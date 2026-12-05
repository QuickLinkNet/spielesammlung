import styles from './Spinner.module.css'

export function Spinner({ label = 'Lädt …' }: { label?: string }) {
  return <span className={styles.spinner} role="status" aria-label={label}>🎲</span>
}
