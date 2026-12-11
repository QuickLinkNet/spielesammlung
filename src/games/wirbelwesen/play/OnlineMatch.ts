import type { TrickLevel } from '../config/tricks'
import { applySnapshot, checksum, takeSnapshot, turnReason, turnThrow } from '../model/snapshot'
import type { Snapshot } from '../model/snapshot'
import type { Team } from '../model/teams'
import { nearestStep } from '../model/tricks'
import type { OverReason, Side, Throw } from '../model/types'
import { MatchController } from './MatchController'

/** Ein Wurf, wie er über den Server läuft (Server-Sicht = Sicht von Sitz 0). n = Zugnummer im Raum. */
export interface WireThrow {
  throw: Pick<Throw, 'slot' | 'power' | 'angle' | 'spin' | 'start' | 'plopp'>
  snap: Snapshot
  sum: string
}

export interface RemoteThrow extends WireThrow {
  n: number
  /** wer geworfen hat (Sitz) */
  seat: Side
}

export interface OnlineSetup {
  /** mein Sitz im Raum (1 = Arena wird für mich gedreht, damit ich unten stehe) */
  seat: Side
  /** alles in Server-Sicht: wer anfängt, Modi und Teams je Sitz */
  starter: Side
  modes: [TrickLevel, TrickLevel]
  teams: [Team, Team]
  /** letzter Endstand vom Server (Weiterspielen nach Neuladen) */
  snap: Snapshot | null
  /** Zugnummer, bis zu der alles im Endstand steckt */
  seen: number
  send: (t: WireThrow) => void
}

/** Pause, bevor die Wiederholung des Gegnerwurfs beginnt (ms) */
const REPLAY_PAUSE = 350

/**
 * Online-Duell: eigener Zug wie gegen die Eule (Drall-Rad, Ziehen, Blitzstart, Plopp-Tipp). Ist der Wurf ganz vorbei,
 * gehen Wurf + Endstand + Prüfsumme an den Server. Gegnerwürfe kommen per Polling (receive) und laufen
 * als Wiederholung mit denselben Bausteinen wie die Eule; danach gilt bei abweichender Prüfsumme der gesendete Endstand.
 */
export class OnlineMatch extends MatchController {
  private readonly flip: boolean
  private readonly seat: Side
  /** Würfe bis zu dieser Zugnummer sind schon im Stand (eigene und nachgespielte) */
  seen: number
  private readonly send: (t: WireThrow) => void
  private readonly queue: RemoteThrow[] = []
  private replaying: RemoteThrow | null = null
  private reason: OverReason | null = null
  /** so oft wurde nach einer Wiederholung der gesendete Endstand übernommen */
  adopted = 0

  constructor(o: OnlineSetup) {
    const flip = o.seat === 1
    const pick = <T>(p: readonly [T, T]): [T, T] => (flip ? [p[1], p[0]] : [p[0], p[1]])
    const modes = pick(o.modes), teams = pick(o.teams)
    super((flip ? 1 - o.starter : o.starter) as Side, 'leicht', modes[0], teams)
    this.flip = flip
    this.seat = o.seat
    this.seen = o.seen
    this.send = o.send
    this.state.modes[1] = modes[1]
    if (o.snap) applySnapshot(this.state, o.snap, flip)
    this.on((e) => { if (e.type === 'over') this.reason = e.reason })
  }

  /** Gegner hat gerade keinen Wurf in Arbeit: das Gerät wartet auf den Server. */
  get waiting(): boolean {
    const s = this.state
    return s.phase === 'aim' && s.turn !== 0 && this.replaying === null && this.aim === null
  }

  /** Neuester Wurf laut Server: nur neue Gegnerwürfe werden nachgespielt. */
  deliver(r: RemoteThrow): void {
    if (r.n <= this.seen) return
    this.seen = r.n
    if (r.seat !== this.seat) this.receive(r)
  }

  /** Gegnerwurf vom Server. Passt er nicht in den Ablauf (z. B. zwei Würfe verpasst), gilt gleich sein Endstand. */
  receive(r: RemoteThrow): void {
    const s = this.state
    if (this.replaying || this.queue.length || (s.phase === 'aim' && s.turn !== 0)) {
      this.queue.push(r)
      if (this.running && !this.replaying && s.phase === 'aim' && s.turn !== 0) this.rivalTurn()
      return
    }
    this.resync(r.snap)
  }

  /** Server-Endstand übernehmen (nach Fehlern oder verpassten Würfen). */
  resync(snap: Snapshot): void {
    this.stop()
    this.aim = null
    this.trick = null
    this.thrower = null
    this.replaying = null
    applySnapshot(this.state, snap, this.flip)
    this.announceOver(snap)
    this.bump()
    this.start()
  }

  /** Spielende, das nur aus dem Endstand kommt (nicht selbst nachgerechnet): einmal melden. */
  private announceOver(snap: Snapshot): void {
    const s = this.state
    if (s.phase !== 'over' || s.winner === null || this.reason || !snap.reason) return
    this.emit({ type: 'over', winner: s.winner, reason: turnReason(snap.reason, this.flip) })
  }

  protected override rivalTurn(): void {
    const r = this.replaying ?? this.queue.shift()
    if (!r) return
    this.replaying = r
    this.later(REPLAY_PAUSE, () => {
      const s = this.state
      if (this.replaying !== r || s.phase !== 'aim' || s.turn === 0 || this.aim) return
      // Wurf in meiner Sicht: Sitz-1-Geräte drehen den Winkel aus der Server-Sicht
      const local = turnThrow(r.throw, this.flip)
      this.showRivalThrow(local, nearestStep(local.spin))
    })
  }

  protected override throwDone(side: Side): void {
    const s = this.state
    if (side === 0) {
      const t = s.throws[s.throws.length - 1]
      const snap = takeSnapshot(s, this.flip, s.phase === 'over' ? this.reason : null)
      const wire = turnThrow({ slot: t.slot, power: t.power, angle: t.angle, spin: t.spin, start: t.start, plopp: t.plopp }, this.flip)
      this.send({ throw: wire, snap, sum: checksum(snap) })
      return
    }
    const r = this.replaying
    this.replaying = null
    if (r && checksum(takeSnapshot(s, this.flip)) !== r.sum) {
      applySnapshot(s, r.snap, this.flip)
      this.adopted++
      this.announceOver(r.snap)
    }
  }
}
