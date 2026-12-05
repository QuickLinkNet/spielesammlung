import styles from './Picker.module.css'

interface Props {
  options: string[]
  value: string
  onChange: (value: string) => void
  label: string
}

export function ColorPicker({ options, value, onChange, label }: Props) {
  return (
    <div className={styles.picker} role="radiogroup" aria-label={label}>
      {options.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={c === value} aria-label={`Farbe ${c}`}
          className={`${styles.item} ${styles.swatch} ${c === value ? styles.active : ''}`}
          style={{ background: c }} onClick={() => onChange(c)} />
      ))}
    </div>
  )
}
