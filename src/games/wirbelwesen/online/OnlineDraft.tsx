import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/atoms/Button'
import { IconButton } from '../../../components/atoms/IconButton'
import { SoundToggle } from '../../../components/atoms/SoundToggle'
import { playSound } from '../../../core/sound'
import type { User } from '../../../core/types'
import { portraitUrl } from '../art'
import { CREATURES, creatureById, TEAM_SIZE } from '../config/creatures'
import { LEVEL_NAMES } from '../config/tricks'
import type { TrickLevel } from '../config/tricks'
import { CreatureInfo } from '../components/team/CreatureInfo'
import { ElementWheel } from '../components/team/ElementWheel'
import { PickCard } from '../components/team/PickCard'
import pickerStyles from '../components/team/TeamPicker.module.css'
import type { Side } from '../model/types'
import type { WirbelView } from './types'
import styles from './Online.module.css'

interface Props {
  view: WirbelView
  seat: Side
  me: User
  rival: User
  mode: TrickLevel
  busy: boolean
  pick: (id: string) => void
  onBack: () => void
}

/** Ein Team als kleine Reihe (Platz 1 = Anführer 👑), leere Plätze gestrichelt. */
function Row({ team, label }: { team: readonly string[]; label: string }) {
  return (
    <div className={styles.rival} aria-label={label}>
      <b>{label}</b>
      {Array.from({ length: TEAM_SIZE }, (_, k) => {
        const id = team[k]
        if (!id) return <span key={k} className={styles.empty}>{k === 0 ? '👑' : '?'}</span>
        const c = creatureById(id)
        return <img key={k} src={portraitUrl(c)} alt={k === 0 ? `${c.name}, Anführer` : c.name} title={c.name} draggable={false} />
      })}
    </div>
  )
}

/**
 * Draft im Wechsel an zwei Geräten: A1, B1, B2, A2, A3, B3 (der Server sagt, wer dran ist).
 * Antippen zeigt ein Wesen an (Fähigkeit + Element-Rad), „nehmen“ wählt es fest. Vergebene Wesen sind ausgegraut.
 */
export function OnlineDraft({ view, seat, me, rival, mode, busy, pick, onBack }: Props) {
  const mine = view.picks[seat], theirs = view.picks[1 - seat]
  const taken = new Set([...mine, ...theirs])
  const [focus, setFocus] = useState(() => CREATURES.find((c) => !taken.has(c.id))?.id ?? CREATURES[0].id)
  const myTurn = view.turnId === me.id
  const free = !taken.has(focus)

  // Ton, wenn der andere gewählt hat und ich dran bin
  const count = useRef(mine.length + theirs.length)
  useEffect(() => {
    const n = mine.length + theirs.length
    if (n > count.current) playSound(myTurn ? 'cuckoo' : 'pop')
    count.current = n
  }, [mine.length, theirs.length, myTurn])
  const status = myTurn
    ? `Du bist dran: Wesen ${mine.length + 1} von ${TEAM_SIZE}${mine.length === 0 ? ' – dein Anführer 👑' : ''}`
    : `Warte auf ${rival.name} … 🌀`
  return (
    <main className={pickerStyles.screen}>
      <header className={pickerStyles.head}>
        <IconButton label="Zurück" onClick={onBack} className={pickerStyles.back}>⬅</IconButton>
        <h1>Wähle im Wechsel <small>Modus {LEVEL_NAMES[mode]}</small></h1>
        <SoundToggle />
      </header>
      <div className={pickerStyles.body}>
        <section className={pickerStyles.grid} aria-label="Alle Wesen">
          {CREATURES.map((c) => (
            <PickCard key={c.id} creature={c} slot={mine.indexOf(c.id)} focused={focus === c.id} full={mine.length >= TEAM_SIZE}
              taken={theirs.includes(c.id)} onTap={(id) => { playSound('tick'); setFocus(id) }} />
          ))}
        </section>
        <aside className={pickerStyles.side}>
          <CreatureInfo id={focus} />
          <ElementWheel focus={creatureById(focus).element} />
        </aside>
      </div>
      <footer className={pickerStyles.bar}>
        <p className={`${styles.status} ${myTurn ? styles.mine : ''}`} role="status">{status}</p>
        <Row team={mine} label="Du" />
        <Row team={theirs} label={rival.name} />
        <div className={pickerStyles.actions}>
          <Button size="lg" color="var(--color-success)" disabled={!myTurn || !free || busy} onClick={() => { playSound('pop'); pick(focus) }}>
            ✅ {creatureById(focus).name} nehmen
          </Button>
        </div>
      </footer>
    </main>
  )
}
