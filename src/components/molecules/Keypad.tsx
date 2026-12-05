import styles from './Keypad.module.css'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'] as const

interface Props {
  onDigit: (digit: string) => void
  onBack: () => void
  disabled?: boolean
}

/** Großes Zahlenfeld für Kinderfinger. */
export function Keypad({ onDigit, onBack, disabled }: Props) {
  return (
    <div className={styles.keys}>
      {KEYS.map((k, i) =>
        k === '' ? (
          <span key={i} />
        ) : (
          <button
            key={k}
            type="button"
            className={`${styles.key} ${k === 'back' ? styles.back : ''}`}
            onClick={() => (k === 'back' ? onBack() : onDigit(k))}
            aria-label={k === 'back' ? 'Letzte Ziffer löschen' : k}
            disabled={disabled}
          >
            {k === 'back' ? '⌫' : k}
          </button>
        ),
      )}
    </div>
  )
}
