import type { GameProps } from '../sdk/types'
import { LevelGame } from '../sdk/LevelGame'
import type { LevelSetupOptions } from '../sdk/LevelSetup'
import { GOALS, LEVELS, levelForAge } from './model/levels'
import type { LevelId } from './model/levels'
import { ShootoutRound } from './modes/ShootoutRound'

const SETUP: LevelSetupOptions<LevelId> = {
  levels: LEVELS,
  levelForAge,
  goals: GOALS,
  goalTitle: 'Wie viele Schüsse?',
  levelTitle: 'Welcher Torwart?',
  startLabel: 'Anstoß! ⚽',
}

/** Torschuss: Ball zum Tor wischen, am Igel-Torwart vorbei. Allein, die Stufe wächst mit. */
export default function TorschussGame(props: GameProps) {
  return <LevelGame {...props} gameId="torschuss" title="⚽ Torschuss" setup={SETUP}
    renderRound={(config, controls) => <ShootoutRound config={config} {...controls} />} />
}
