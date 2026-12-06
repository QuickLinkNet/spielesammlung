import { useEffect } from 'react'
import { playSound } from '../core/sound'
import type { User } from '../core/types'
import { findSticker } from './catalog'
import type { StickerGift } from './give'
import styles from './StickerGifts.module.css'

interface Props {
  gifts: StickerGift[] | null
  users: User[]
}

const RARITY_LABEL = { normal: '', selten: 'Selten! ', glitzer: 'Glitzer! ' }

/** Siegerbildschirm: die neuen Sticker springen nacheinander herein. */
export function StickerGifts({ gifts, users }: Props) {
  const arrived = !!gifts?.length
  useEffect(() => { if (arrived) playSound('pop') }, [arrived])
  if (gifts === null) return <p className={styles.loading}>Sticker werden ausgepackt … 🎁</p>
  if (gifts.length === 0) return null
  return (
    <div className={styles.box}>
      <p className={styles.title}>Neue Sticker fürs Album:</p>
      <ul className={styles.list}>
        {gifts.map((g, i) => {
          const s = findSticker(g.stickerId)
          if (!s) return null
          const owner = users.length > 1 ? users.find((u) => u.id === g.userId) : undefined
          return (
            <li key={`${g.userId}-${g.stickerId}-${i}`} className={`${styles.sticker} ${styles[s.rarity]}`}
              style={{ animationDelay: `${0.3 + i * 0.35}s`, borderColor: owner?.color }}>
              <span className={styles.emoji} aria-hidden>{s.emoji}</span>
              <span className={styles.name}>{RARITY_LABEL[s.rarity]}{s.name}</span>
              <span className={styles.tag}>{g.isNew ? 'Neu!' : 'Doppelt'}{owner ? ` · ${owner.name}` : ''}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
