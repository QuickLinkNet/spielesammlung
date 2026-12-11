import { useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { StickyAction } from '../../../components/molecules/StickyAction'
import { ChoiceGroup } from '../../../components/molecules/ChoiceGroup'
import { owlUser } from './seats'
import type { BotLevel, Seat } from './seats'
import styles from '../LevelSetup.module.css'

export interface BoardSetupOptions {
  /** Höchstzahl Gegner (Würfel-Wettlauf: 3, sonst 1) */
  maxOpponents?: number
  startLabel: string
  /** Welche Eulen zur Wahl stehen (leichteste zuerst). Standard: leicht + schlau. */
  owls?: BotLevel[]
}

interface Props extends BoardSetupOptions {
  me: User
  accounts: User[]
  initial: Seat[] | null
  /** Mitspieler am selben Gerät anbieten? Spiele mit Online-Modus: nein (jeder am eigenen Gerät). */
  localHumans?: boolean
  /** Zusätzliche Einstellungen des Spiels */
  children?: ReactNode
  onStart: (seats: Seat[]) => void
}

const OWLS: BotLevel[] = ['leicht', 'schlau']

/** Eulen-Bild in der Auswahl: jede Stufe unterscheidbar (Küken 🐣 · Eule 🦉 · schlau 🦉 mit Doktorhut 🎓). */
function OwlIcon({ level }: { level: BotLevel }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', fontSize: 40, lineHeight: 1 }}>
      {owlUser(level).avatar}
      {level === 'schlau' && <span aria-hidden style={{ position: 'absolute', top: -14, left: 6, fontSize: 26 }}>🎓</span>}
    </span>
  )
}

/** Gegen wen? Die Eule (leicht/schlau) – und nur bei Spielen ohne Online-Modus auch Geschwister am selben Gerät. */
export function BoardSetup({ me, accounts, initial, localHumans = true, maxOpponents = 1, startLabel, owls = OWLS, children, onStart }: Props) {
  const others = localHumans ? accounts.filter((p) => p.id !== me.id).sort((a, b) => Number(a.role === 'admin') - Number(b.role === 'admin')) : []
  const fromInitial = initial?.slice(1).filter((s) => localHumans || s.bot).map((s) => (s.bot ? `bot-${s.bot}` : String(s.user.id)))
  const [picked, setPicked] = useState<string[]>(fromInitial?.length ? fromInitial : ['bot-leicht'])
  const multi = maxOpponents > 1

  const toggle = (value: string) => {
    if (!multi) return setPicked([value])
    setPicked((list) => {
      if (list.includes(value)) return list.length > 1 ? list.filter((v) => v !== value) : list
      // Nur eine Eule gleichzeitig – sonst wird es unübersichtlich.
      const rest = value.startsWith('bot-') ? list.filter((v) => !v.startsWith('bot-')) : list
      return rest.length >= maxOpponents ? [...rest.slice(1), value] : [...rest, value]
    })
  }

  const seats = (): Seat[] => [
    { user: me, bot: null },
    ...picked.map((v, i): Seat => {
      if (v.startsWith('bot-')) {
        const level = v.slice(4) as BotLevel
        return { user: owlUser(level, i), bot: level }
      }
      return { user: others.find((o) => String(o.id) === v)!, bot: null }
    }).filter((s) => s.user),
  ]

  return (
    <div className={styles.setup}>
      <ChoiceGroup
        title={multi ? `Wer spielt mit? (bis ${maxOpponents + 1} Spieler)` : 'Gegen wen spielst du?'}
        selected={multi ? picked : picked[0]}
        onSelect={toggle}
        choices={[
          ...owls.map((l) => ({ value: `bot-${l}`, label: owlUser(l).name, icon: <OwlIcon level={l} /> })),
          ...others.map((p) => ({ value: String(p.id), label: p.name, icon: <Avatar user={p} size={48} /> })),
        ]}
      />
      {children}
      <StickyAction>
        <Button size="lg" color="var(--color-success)" onClick={() => onStart(seats())}>{startLabel}</Button>
      </StickyAction>
    </div>
  )
}
