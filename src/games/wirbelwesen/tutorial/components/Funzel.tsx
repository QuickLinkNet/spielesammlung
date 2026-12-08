import styles from './Funzel.module.css'

/**
 * Funzel – Trainerin der Übungswiese: ein kleiner Glimmling (Laternen-Wesen von den Rängen der Arena).
 * Eigene Zeichnung (SVG): runder Glas-Bauch mit Flämmchen, Henkel, große Augen, Wackel-Füßchen.
 * mood: happy = hüpft (Lob), talk = wippt beim Sprechen.
 */
export function Funzel({ size = 72, mood = 'talk' }: { size?: number; mood?: 'talk' | 'happy' }) {
  return (
    <svg className={`${styles.funzel} ${styles[mood]}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Funzel">
      <defs>
        <radialGradient id="funzel-glow" cx="50%" cy="58%" r="55%">
          <stop offset="0%" stopColor="#fff6c2" />
          <stop offset="55%" stopColor="#ffd23f" />
          <stop offset="100%" stopColor="#ff9f1c" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="58" r="44" fill="#ffd23f" opacity="0.18" className={styles.halo} />
      <path d="M38 22 Q50 6 62 22" fill="none" stroke="#6b4bd6" strokeWidth="5" strokeLinecap="round" />
      <rect x="33" y="20" width="34" height="9" rx="4" fill="#6b4bd6" />
      <ellipse cx="50" cy="58" rx="30" ry="29" fill="url(#funzel-glow)" stroke="#6b4bd6" strokeWidth="4" />
      <path d="M50 70 Q41 62 47 52 Q49 58 52 55 Q51 47 56 43 Q55 52 60 58 Q62 68 50 70Z" fill="#ff7a45" opacity="0.55" />
      <ellipse cx="40" cy="55" rx="6" ry="7.5" fill="#2a1b5e" />
      <ellipse cx="60" cy="55" rx="6" ry="7.5" fill="#2a1b5e" />
      <circle cx="42" cy="52" r="2.2" fill="#fff" />
      <circle cx="62" cy="52" r="2.2" fill="#fff" />
      <path d="M43 68 Q50 74 57 68" fill="none" stroke="#2a1b5e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="66" r="4" fill="#ff7a8a" opacity="0.6" />
      <circle cx="68" cy="66" r="4" fill="#ff7a8a" opacity="0.6" />
      <ellipse cx="40" cy="89" rx="7" ry="4" fill="#6b4bd6" className={styles.foot} />
      <ellipse cx="60" cy="89" rx="7" ry="4" fill="#6b4bd6" className={styles.foot} />
    </svg>
  )
}
