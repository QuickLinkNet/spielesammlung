import { useEffect, useState } from 'react'
import { stickersApi } from '../core/api/endpoints'
import type { StickerCounts } from '../core/api/endpoints'
import { useAuth } from '../core/auth/context'
import { Avatar } from '../components/atoms/Avatar'
import { Spinner } from '../components/atoms/Spinner'
import { TopBar } from '../components/organisms/TopBar'
import { PageLayout } from '../components/templates/PageLayout'
import { ALL_STICKERS, PAGES } from '../stickers/catalog'
import { StickerSlot } from '../stickers/StickerSlot'
import styles from './AlbumPage.module.css'

/** Sticker-Album zum Durchblättern – jedes Kind hat sein eigenes, die Geschwister darf man anschauen. */
export function AlbumPage() {
  const { me, accounts } = useAuth()
  const [counts, setCounts] = useState<StickerCounts | null>(null)
  const [failed, setFailed] = useState(false)
  const [ownerId, setOwnerId] = useState(me?.id ?? 0)
  const [pageId, setPageId] = useState(PAGES[0].id)

  useEffect(() => {
    stickersApi.all().then(setCounts).catch(() => setFailed(true))
  }, [])

  const mine = counts?.[String(ownerId)] ?? {}
  const total = ALL_STICKERS.filter((s) => mine[s.id]).length
  const page = PAGES.find((p) => p.id === pageId) ?? PAGES[0]
  // Kinder immer, Erwachsene nur mit eigenen Stickern (oder wenn man es selbst ist).
  const owners = accounts.filter((a) => a.role === 'kind' || a.id === me?.id || Object.keys(counts?.[String(a.id)] ?? {}).length > 0)

  return (
    <PageLayout header={<TopBar title="📒 Sticker-Album" back="/spiele" />}>
      {owners.length > 1 && (
        <div className={styles.owners} role="radiogroup" aria-label="Wessen Album?">
          {owners.map((u) => (
            <button key={u.id} type="button" role="radio" aria-checked={u.id === ownerId}
              className={`${styles.owner} ${u.id === ownerId ? styles.active : ''}`} onClick={() => setOwnerId(u.id)}>
              <Avatar user={u} size={36} /> {u.name}
            </button>
          ))}
        </div>
      )}
      {failed ? <p className={styles.note}>Das Album lässt sich gerade nicht laden. 🙈</p>
        : !counts ? <Spinner label="Album wird aufgeschlagen …" />
        : (
          <>
            <div className={styles.progress} aria-label={`${total} von ${ALL_STICKERS.length} Stickern`}>
              <div className={styles.bar} style={{ width: `${(total / ALL_STICKERS.length) * 100}%` }} />
              <span className={styles.label}>{total} / {ALL_STICKERS.length} Sticker</span>
            </div>
            <nav className={styles.tabs} aria-label="Album-Seiten">
              {PAGES.map((p) => {
                const got = p.stickers.filter((s) => mine[s.id]).length
                return (
                  <button key={p.id} type="button" aria-current={p.id === page.id}
                    className={`${styles.tab} ${p.id === page.id ? styles.active : ''}`} onClick={() => setPageId(p.id)}>
                    <span aria-hidden>{p.icon}</span> {p.title}
                    <small>{got === p.stickers.length ? '✅' : `${got}/${p.stickers.length}`}</small>
                  </button>
                )
              })}
            </nav>
            <p className={styles.note}>{page.gameId === null
              ? 'Glitzer-Sticker gibt es, wenn du eine neue Stufe erreichst. ✨'
              : 'Jede Runde bringt einen Sticker – perfekte Runden und Siege einen seltenen!'}</p>
            <ul key={`${ownerId}-${page.id}`} className={styles.grid}>
              {page.stickers.map((s, i) => <StickerSlot key={s.id} sticker={s} count={mine[s.id] ?? 0} delay={i * 0.03} />)}
            </ul>
          </>
        )}
    </PageLayout>
  )
}
