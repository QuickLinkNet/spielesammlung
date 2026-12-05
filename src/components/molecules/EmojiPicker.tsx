import styles from './Picker.module.css'

interface Props {
  options: string[]
  value: string
  onChange: (value: string) => void
  label: string
}

export function EmojiPicker({ options, value, onChange, label }: Props) {
  return (
    <div className={styles.picker} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={o === value} aria-label={o}
          className={`${styles.item} ${o === value ? styles.active : ''}`} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}
