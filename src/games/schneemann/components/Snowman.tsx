import type { CSSProperties } from 'react'
import { MAX_WRONG } from '../model/rules'
import type { RoundStatus } from '../model/rules'
import styles from './Snowman.module.css'

interface Props {
  wrong: number
  status: RoundStatus
}

/**
 * Eigener Schneemann (SVG). Jeder Fehler nimmt ein Teil weg: Hut, Schal, Arme, Nase, Knöpfe –
 * beim letzten schmilzt er zur Pfütze. Die Sonne wächst mit. Geschafft = er hüpft vor Freude.
 */
export function Snowman({ wrong: rawWrong, status }: Props) {
  // Geschafft: alle verlorenen Teile fliegen zurück – Belohnung statt Strafe.
  const wrong = status === 'geschafft' ? 0 : rawWrong
  const gone = (step: number) => (wrong >= step ? styles.gone : '')
  const melted = status === 'geschmolzen'
  const sun = 0.6 + Math.min(wrong, MAX_WRONG) * 0.12
  return (
    <svg viewBox="0 0 220 250" className={`${styles.svg} ${status === 'geschafft' ? styles.happy : ''}`} role="img"
      aria-label={melted ? 'Der Schneemann ist geschmolzen' : `Schneemann, noch ${MAX_WRONG - wrong} Versuche`}>
      <g className={styles.sun} style={{ '--s': sun } as CSSProperties}>
        <circle cx="186" cy="34" r="16" fill="#ffcf33" />
        {Array.from({ length: 8 }, (_, k) => (
          <line key={k} x1="186" y1="10" x2="186" y2="2" stroke="#ffb020" strokeWidth="4" strokeLinecap="round"
            transform={`rotate(${k * 45} 186 34)`} />
        ))}
      </g>
      <ellipse cx="110" cy="232" rx={melted ? 80 : 62} ry={melted ? 14 : 9} fill="#cdeaff" className={styles.puddle} />
      <g className={`${styles.body} ${melted ? styles.melt : ''}`} style={{ '--squash': 1 - Math.min(wrong, 6) * 0.025 } as CSSProperties}>
        <circle cx="110" cy="190" r="44" fill="#fff" stroke="#d7e6f7" strokeWidth="3" />
        <circle cx="110" cy="122" r="33" fill="#fff" stroke="#d7e6f7" strokeWidth="3" />
        <circle cx="110" cy="68" r="25" fill="#fff" stroke="#d7e6f7" strokeWidth="3" />
        <g className={gone(6)}>
          <circle cx="110" cy="110" r="4" fill="#3d3354" />
          <circle cx="110" cy="124" r="4" fill="#3d3354" />
          <circle cx="110" cy="138" r="4" fill="#3d3354" />
        </g>
        <g fill="#3d3354">
          <circle cx="101" cy="63" r="3.5" />
          <circle cx="119" cy="63" r="3.5" />
          <path d="M100 76 q10 7 20 0" stroke="#3d3354" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
        <path d="M110 68 l22 5 l-22 4 z" fill="#ff8a1f" className={gone(5)} />
        <path d="M78 118 l-30 -22 m10 7 l-8 -12 m8 12 l-14 0" stroke="#8a5a34" strokeWidth="4" fill="none" strokeLinecap="round" className={`${styles.arm} ${gone(3)}`} />
        <path d="M142 118 l30 -22 m-10 7 l8 -12 m-8 12 l14 0" stroke="#8a5a34" strokeWidth="4" fill="none" strokeLinecap="round" className={`${styles.arm} ${styles.right} ${gone(4)}`} />
        <path d="M84 92 q26 12 52 0 l0 10 q-26 12 -52 0 z" fill="#e5484d" className={gone(2)} />
        <path d="M120 98 l6 26 l10 -2 l-6 -24 z" fill="#c93a3f" className={gone(2)} />
        <g className={gone(1)}>
          <rect x="88" y="38" width="44" height="6" rx="3" fill="#2b2250" />
          <rect x="95" y="16" width="30" height="24" rx="4" fill="#2b2250" />
          <rect x="95" y="32" width="30" height="5" fill="#7a5cf0" />
        </g>
      </g>
      {melted && (
        <g className={styles.leftovers}>
          <path d="M92 228 l22 4 l-22 4 z" fill="#ff8a1f" />
          <rect x="118" y="218" width="30" height="16" rx="3" fill="#2b2250" transform="rotate(-12 133 226)" />
        </g>
      )}
    </svg>
  )
}
