import type { Sticker } from './catalog'
import styles from './StickerSlot.module.css'

interface Props {
  sticker: Sticker
  count: number
  delay: number
}

/** Ein Platz im Album: eingeklebt oder ein geheimnisvolles Fragezeichen. */
export function StickerSlot({ sticker, count, delay }: Props) {
  const has = count > 0
  const hint = sticker.rarity === 'normal' ? '' : sticker.rarity === 'glitzer' ? ' (Glitzer)' : ' (selten)'
  return (
    <li className={`${styles.slot} ${styles[sticker.rarity]} ${has ? styles.has : styles.missing}`}
      style={{ animationDelay: `${delay}s` }} aria-label={has ? `${sticker.name}${hint}` : `Noch nicht gefunden${hint}`}>
      <span className={styles.emoji} aria-hidden>{has ? sticker.emoji : '?'}</span>
      <span className={styles.name}>{has ? sticker.name : '???'}</span>
      {count > 1 && <span className={styles.count}>×{count}</span>}
    </li>
  )
}
