import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button } from '../../../../components/atoms/Button'
import { IconButton } from '../../../../components/atoms/IconButton'
import { SoundToggle } from '../../../../components/atoms/SoundToggle'
import { playSound } from '../../../../core/sound'
import type { User } from '../../../../core/types'
import { OWL } from '../../config/balance'
import type { OwlLevel } from '../../config/balance'
import { CREATURES, creatureById, TEAM_SIZE } from '../../config/creatures'
import type { Team } from '../../model/teams'
import { loadTeam } from '../../play/lastTeam'
import type { TeamEvent } from '../../play/driver'
import { TeamDraft } from '../../play/teamDraft'
import { CreatureInfo } from './CreatureInfo'
import { ElementWheel } from './ElementWheel'
import { PickCard } from './PickCard'
import { TeamReveal } from './TeamReveal'
import { TeamSlots } from './TeamSlots'
import styles from './TeamPicker.module.css'

interface Props {
  me: User
  owl: User
  level: OwlLevel
  onDone: (teams: [Team, Team]) => void
  onBack: () => void
  /** Übungswiese: mit diesem Team beginnen (z. B. leer) statt dem letzten, und jedes Ereignis mitbekommen */
  initial?: Team
  onEvent?: (e: TeamEvent) => void
}

const same = (a: Team, b: Team) => a.length === b.length && a.every((id, k) => id === b[k])

/**
 * Team-Wahl vor jeder Partie: 12 Karten in 6 Element-Spalten, drei Plätze (Platz 1 = Anführer 👑),
 * Element-Rad zeigt, wer wen schlägt. Danach draftet die Eule (schlau: kontert) und die Teams werden enthüllt.
 */
export function TeamPicker({ me, owl, level, onDone, onBack, initial, onEvent }: Props) {
  const [last] = useState(() => (initial ? null : loadTeam(me.id)))
  const [draft] = useState(() => new TeamDraft(initial ?? last, level))
  const latest = useRef(onEvent)
  useEffect(() => { latest.current = onEvent })
  useSyncExternalStore(draft.subscribe, draft.getVersion)
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { wirbelTeam: draft })
    const off = draft.on((e) => {
      latest.current?.(e)
      if (e.type === 'teamPick') playSound('pop')
      else if (e.type === 'teamDrop') playSound('place')
      else if (e.type === 'leader') playSound('right')
      else if (e.type === 'teamSet') playSound('whoosh')
      else if (e.type === 'teamsReady') playSound('magic')
    })
    return () => { off(); draft.stop() }
  }, [draft])
  useEffect(() => { if (draft.shown > 0) playSound('pop') }, [draft.shown])

  const team = draft.team
  const picking = draft.phase === 'pick'
  const go = () => {
    playSound('cuckoo')
    draft.confirm()
  }
  return (
    <main className={styles.screen}>
      <header className={styles.head}>
        <IconButton label="Zurück" onClick={onBack} className={styles.back}>⬅</IconButton>
        <h1>{picking ? `Wähle ${TEAM_SIZE} Wesen` : 'Teams'} {picking && <small>{team.length}/{TEAM_SIZE}</small>}</h1>
        <SoundToggle />
      </header>
      {picking ? (
        <div className={styles.body}>
          <section className={styles.grid} data-tut="karten" aria-label="Alle Wesen">
            {CREATURES.map((c) => (
              <PickCard key={c.id} creature={c} slot={team.indexOf(c.id)} focused={draft.focus === c.id}
                full={team.length >= TEAM_SIZE} onTap={(id) => draft.tap(id)} />
            ))}
          </section>
          <aside className={styles.side}>
            <CreatureInfo id={draft.focus} />
            <ElementWheel focus={creatureById(draft.focus).element} />
          </aside>
        </div>
      ) : (
        <div className={`${styles.body} ${styles.single}`}>
          <TeamReveal mine={team} owlTeam={draft.owlTeam} owlName={owl.name} clever={OWL[level].counterPick}
            thinking={draft.phase === 'owl'} shown={draft.shown} done={draft.done} onGo={() => onDone([team, draft.owlTeam])} />
        </div>
      )}
      {picking && (
        <footer className={styles.bar}>
          <TeamSlots team={team} onLead={(id) => draft.lead(id)} />
          <div className={styles.actions}>
            <Button variant="soft" onClick={() => draft.random()}>🎲 Zufall</Button>
            {last && !same(last, team) && <Button variant="soft" onClick={() => draft.set(last, 'last')}>↩️ Wie letztes Mal</Button>}
            <Button size="lg" color="var(--color-success)" disabled={!draft.ready} onClick={go} data-tut="los">Los! 🌀</Button>
          </div>
        </footer>
      )}
    </main>
  )
}
