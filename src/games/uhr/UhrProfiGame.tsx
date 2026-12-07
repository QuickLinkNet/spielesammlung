import type { GameProps } from '../sdk/types'
import { LevelGame } from '../sdk/LevelGame'
import type { LevelSetupOptions } from '../sdk/LevelSetup'
import { GOALS, LEVELS, levelForAge } from './model/levels'
import type { LevelId } from './model/levels'
import { ClockRound } from './modes/ClockRound'

const SETUP: LevelSetupOptions<LevelId> = {
  levels: LEVELS,
  levelForAge,
  goals: GOALS,
  goalTitle: 'Wie oft soll der Kuckuck rufen?',
  levelTitle: 'Welche Uhrzeiten?',
  startLabel: 'Tick, tack – los! 🕰️',
}

export default function UhrProfiGame(props: GameProps) {
  return <LevelGame {...props} gameId="uhr" title="🕰️ Uhr-Profi" setup={SETUP} online
    renderRound={(config, controls) => <ClockRound config={config} {...controls} />} />
}
