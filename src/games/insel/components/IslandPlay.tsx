import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import type { User } from '../../../core/types'
import { stickersApi } from '../../../core/api/endpoints'
import { IconButton } from '../../../components/atoms/IconButton'
import { CREATURES, findCreature } from '../model/catalog'
import type { ToolId } from '../model/catalog'
import type { Tiles } from '../model/island'
import { arrivals, nextWish, progressOf, residents as residentsOf } from '../model/residents'
import { markGiven, wasGiven } from '../model/memory'
import { ArrivalBanner } from './ArrivalBanner'
import { CreatureBook } from './CreatureBook'
import { IslandView } from './IslandView'
import type { Burst } from './IslandView'
import { Toolbar } from './Toolbar'
import { WishCard } from './WishCard'
import styles from './Overlay.module.css'
import page from './IslandPlay.module.css'

interface Props {
  tiles: Tiles
  me: User
  /** Für Sticker: pro Insel gibt es jedes Tier nur einmal */
  islandKey: string
  title: string
  onPlace: (index: number, tool: ToolId) => void
  onBack: () => void
  /** Funke von jemand anderem (online): Feld + Farbe */
  remoteBurst?: Burst | null
  /** Zusätzliches in der Kopfzeile (Mitspieler, Fertig-Knopf) */
  extra?: ReactNode
}

/** Der Spielbildschirm der Wunderinsel – allein und online gleich. */
export function IslandPlay({ tiles, me, islandKey, title, onPlace, onBack, remoteBurst, extra }: Props) {
  const [tool, setTool] = useState<ToolId>('moehre')
  const [night, setNight] = useState(false)
  const [book, setBook] = useState(false)
  const [burst, setBurst] = useState<Burst | null>(null)
  const [banner, setBanner] = useState<{ id: string; sticker: boolean; k: number }[]>([])
  const bannerKey = useRef(0)
  const residents = useMemo(() => residentsOf(tiles), [tiles])
  const wish = useMemo(() => nextWish(tiles), [tiles])
  const before = useRef<string[] | null>(null)

  // Neue Bewohner: Jubel, Vorlesen, Sticker (je Insel nur einmal pro Tier, nur fürs eigene Konto).
  useEffect(() => {
    const prev = before.current
    before.current = residents
    if (prev === null) return
    const fresh = arrivals(prev, residents)
    if (fresh.length === 0) return
    playSound('magic')
    const gifts = fresh.filter((id) => !wasGiven(me.id, islandKey, id))
    gifts.forEach((id) => markGiven(me.id, islandKey, id))
    if (gifts.length) stickersApi.add({ [me.id]: gifts.slice(0, 4).map((id) => `insel-${id}`) }).catch(() => undefined)
    setBanner((list) => [...list, ...fresh.map((id) => ({ id, sticker: gifts.includes(id), k: ++bannerKey.current }))])
    const first = findCreature(fresh[0])
    if (first) speak(`${first.title} ist eingezogen!`)
  }, [residents, me.id, islandKey])

  const sparks = useRef(0)
  const fire = useCallback((index: number, color: string) => setBurst({ index, color, n: ++sparks.current }), [])

  const place = useCallback((index: number) => {
    playSound(tool === 'wasser' ? 'whoosh' : 'place')
    fire(index, me.color)
    onPlace(index, tool)
  }, [tool, me.color, onPlace, fire])

  // Was andere bauen, funkelt in deren Farbe (nicht schon beim Hereinkommen).
  const seenRemote = useRef(remoteBurst?.n ?? null)
  useEffect(() => {
    if (!remoteBurst || remoteBurst.n === seenRemote.current) return
    seenRemote.current = remoteBurst.n
    fire(remoteBurst.index, remoteBurst.color)
    playSound('pop')
  }, [remoteBurst, fire])

  const greet = useCallback((id: string) => {
    const c = findCreature(id)
    if (!c) return
    playSound('pop')
    speak(`Hallo! Ich bin ${c.title.charAt(0).toLowerCase()}${c.title.slice(1)}.`)
  }, [])

  const toggleNight = () => {
    playSound('whoosh')
    setNight((n) => !n)
  }
  const doneBanner = useCallback(() => setBanner((list) => list.slice(1)), [])

  return (
    <main className={page.screen}>
      <IslandView tiles={tiles} residents={residents} night={night} burst={burst} onTile={place} onCreature={greet} />
      <header className={styles.hud}>
        <IconButton label="Zurück" onClick={onBack}>⬅</IconButton>
        <h1 className={styles.title}>{title}</h1>
        {extra}
        <button type="button" className={styles.chip} onClick={() => setBook(true)} aria-label="Tier-Buch öffnen">
          🐾 {residents.length}/{CREATURES.length}
        </button>
        <button type="button" className={styles.chip} onClick={toggleNight} aria-label={night ? 'Tag machen' : 'Nacht machen'}>
          {night ? '☀️' : '🌙'}
        </button>
      </header>
      <WishCard wish={wish} progress={wish ? progressOf(wish, tiles) : []} />
      <Toolbar selected={tool} color={me.color} onSelect={setTool} />
      {banner[0] && <ArrivalBanner key={banner[0].k} creatureId={banner[0].id} sticker={banner[0].sticker} onDone={doneBanner} />}
      {book && <CreatureBook residents={residents} onClose={() => setBook(false)} />}
    </main>
  )
}
