import { TIMING } from '../config/balance'
import type { OwlLevel } from '../config/balance'
import { CREATURES, DEFAULT_TEAMS, TEAM_SIZE } from '../config/creatures'
import { freshSeed, seeded } from '../model/seed'
import type { Rng } from '../model/seed'
import { leaderElement, makeLeader, owlDraft, randomTeam, toggle } from '../model/teams'
import type { Team } from '../model/teams'
import type { TeamEvent } from './driver'

/** pick = du wählst · owl = Eule überlegt („Hmm… 🦉“) · reveal = ihre Karten erscheinen, dann geht es los */
export type DraftPhase = 'pick' | 'owl' | 'reveal'

/**
 * Team-Wahl vor der Partie (wie MatchController: React liest per subscribe/version, Ereignisse per on()).
 * Du wählst zuerst (Platz 1 = Anführer), dann draftet die Eule aus den übrigen 9 und zeigt ihre Karten nacheinander.
 */
export class TeamDraft {
  team: Team
  owlTeam: Team = []
  phase: DraftPhase = 'pick'
  /** so viele Karten der Eule sind schon aufgedeckt */
  shown = 0
  /** zuletzt angetipptes Wesen (Element-Rad + Fähigkeit) */
  focus: string
  private version = 0
  private readonly owl: OwlLevel
  private readonly rng: Rng
  private readonly views = new Set<() => void>()
  private readonly listeners = new Set<(e: TeamEvent) => void>()
  private readonly timers = new Set<number>()

  constructor(initial: Team | null, owl: OwlLevel, seed = freshSeed()) {
    this.team = initial ?? DEFAULT_TEAMS[0]
    this.focus = this.team[0] ?? CREATURES[0].id
    this.owl = owl
    this.rng = seeded(seed)
  }

  subscribe = (fn: () => void) => {
    this.views.add(fn)
    return () => { this.views.delete(fn) }
  }

  getVersion = () => this.version

  on(fn: (e: TeamEvent) => void): () => void {
    this.listeners.add(fn)
    return () => { this.listeners.delete(fn) }
  }

  get ready(): boolean {
    return this.team.length === TEAM_SIZE
  }

  /** Karte antippen: ins Team (hinten an, bei vollem Team auf den letzten Platz getauscht) oder wieder raus. */
  tap(id: string): void {
    if (this.phase !== 'pick') return
    const before = this.team
    this.team = toggle(before, id)
    this.focus = id
    if (this.team.length > before.length || (this.team !== before && this.team.includes(id))) this.emit({ type: 'teamPick', id, team: this.team })
    else if (this.team.length < before.length) this.emit({ type: 'teamDrop', id, team: this.team })
    this.bump()
  }

  /** Platz antippen: dieses Wesen wird Anführer (Krone). */
  lead(id: string): void {
    if (this.phase !== 'pick' || this.team[0] === id || !this.team.includes(id)) return
    this.team = makeLeader(this.team, id)
    this.focus = id
    this.emit({ type: 'leader', id, team: this.team })
    this.bump()
  }

  /** Zufall 🎲 oder „Wie letztes Mal“. */
  set(team: Team, how: 'random' | 'last'): void {
    if (this.phase !== 'pick') return
    this.team = team
    this.focus = team[0] ?? this.focus
    this.emit({ type: 'teamSet', how, team })
    this.bump()
  }

  random(): void {
    this.set(randomTeam(this.rng), 'random')
  }

  /** Los! Die Eule überlegt, wählt und deckt ihre Karten nacheinander auf. */
  confirm(): void {
    if (this.phase !== 'pick' || !this.ready) return
    this.owlTeam = owlDraft(this.team, this.owl, this.rng)
    this.phase = 'owl'
    this.bump()
    this.later(TIMING.owlDraft, () => {
      this.phase = 'reveal'
      this.bump()
      this.revealNext()
    })
  }

  private revealNext(): void {
    this.shown++
    this.bump()
    if (this.shown < this.owlTeam.length) return void this.later(TIMING.owlCardGap, () => this.revealNext())
    const teams: [Team, Team] = [this.team, this.owlTeam]
    this.emit({ type: 'teamsReady', teams, leaders: [leaderElement(this.team), leaderElement(this.owlTeam)] })
  }

  get done(): boolean {
    return this.phase === 'reveal' && this.shown >= this.owlTeam.length
  }

  stop(): void {
    this.timers.forEach((t) => window.clearTimeout(t))
    this.timers.clear()
  }

  private later(ms: number, fn: () => void): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id)
      fn()
    }, ms)
    this.timers.add(id)
  }

  private emit(e: TeamEvent): void {
    this.listeners.forEach((fn) => fn(e))
  }

  private bump(): void {
    this.version++
    this.views.forEach((fn) => fn())
  }
}
