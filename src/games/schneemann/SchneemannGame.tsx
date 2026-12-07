import { useEffect, useState } from 'react'
import { errorMessage } from '../../core/api/client'
import { roomsApi } from '../../core/api/rooms'
import { useFeedback } from '../../core/feedback/context'
import { stopSpeaking } from '../../core/speech'
import { Button } from '../../components/atoms/Button'
import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import { StickyAction } from '../../components/molecules/StickyAction'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import type { GameProps } from '../sdk/types'
import { GameLobby } from '../sdk/GameLobby'
import { useLastConfig } from '../sdk/lastConfig'
import { findLevel, LEVELS, levelForAge } from './model/words'
import type { SnowLevel } from './model/words'
import { SoloSnowman } from './modes/SoloSnowman'
import { OnlineSnowman } from './online/OnlineSnowman'
import styles from './components/Snow.module.css'

type Mode = 'eule' | 'online'
type View = { kind: 'lobby' } | { kind: 'setup'; mode: Mode } | { kind: 'solo'; level: SnowLevel } | { kind: 'room'; code: string }

/** Schneemann-Raten: allein gegen die Eule oder online (einer denkt sich ein Wort aus, die anderen raten). */
export default function SchneemannGame({ me, accounts, onFinish, onExit }: GameProps) {
  const { toast } = useFeedback()
  const [view, setView] = useState<View>({ kind: 'lobby' })
  const [last, setLast] = useLastConfig<{ level: SnowLevel }>('schneemann', me, accounts)
  const [level, setLevel] = useState<SnowLevel>(last?.level ?? levelForAge(me.age))
  const [round, setRound] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => stopSpeaking, [])
  const lobby = () => setView({ kind: 'lobby' })

  const start = async (mode: Mode, lvl: SnowLevel) => {
    setLast({ level: lvl })
    if (mode === 'eule') {
      setRound((r) => r + 1)
      return setView({ kind: 'solo', level: lvl })
    }
    setBusy(true)
    try {
      const room = await roomsApi.create('schneemann', { level: lvl })
      setView({ kind: 'room', code: room.code })
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (view.kind === 'solo') {
    return <SoloSnowman key={round} me={me} level={view.level} onFinish={onFinish} onAgain={() => setRound((r) => r + 1)}
      onSetup={() => setView({ kind: 'setup', mode: 'eule' })} onExit={onExit} />
  }
  if (view.kind === 'room') return <OnlineSnowman code={view.code} me={me} accounts={accounts} onLeave={lobby} onExit={onExit} />

  if (view.kind === 'setup') {
    const online = view.mode === 'online'
    return (
      <PageLayout header={<TopBar title={online ? '📱📱 Schneemann online' : '⛄ Gegen die Eule'} back={lobby} />}>
        <div className={styles.levels}>
          <ChoiceGroup title="Welche Wörter?" selected={level} onSelect={setLevel}
            choices={LEVELS.map((l) => ({ value: l.id, label: `${l.label} · ${l.hint}`, icon: <span style={{ fontSize: 36 }}>{l.icon}</span> }))} />
          <StickyAction>
            <Button size="lg" color="var(--color-success)" disabled={busy} onClick={() => void start(view.mode, level)}>
              {online ? 'Spiel eröffnen 📱' : "Los geht's! ⛄"}
            </Button>
          </StickyAction>
        </div>
      </PageLayout>
    )
  }

  return (
    <GameLobby gameId="schneemann" me={me} accounts={accounts} onExit={onExit}
      quick={last ? { label: `Gegen die Eule · ${findLevel(last.level).label}`, onStart: () => void start('eule', last.level) } : null}
      newLabel="Gegen die Eule" newHint="Die Eule denkt sich Wörter aus, du rätst"
      onNew={() => setView({ kind: 'setup', mode: 'eule' })}
      online={{
        maxSeats: 4,
        roomLabel: (r) => `Wörter: ${r.label}`,
        onJoined: (code) => setView({ kind: 'room', code }),
        onNewOnline: () => setView({ kind: 'setup', mode: 'online' }),
      }} />
  )
}
