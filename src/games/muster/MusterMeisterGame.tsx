import type { GameProps } from '../sdk/types'
import { LevelGame } from '../sdk/LevelGame'
import type { LevelSetupOptions } from '../sdk/LevelSetup'
import { GOALS, LEVELS, levelForAge } from './model/levels'
import type { PatternLevelId } from './model/levels'
import { PatternRound } from './modes/PatternRound'

const SETUP: LevelSetupOptions<PatternLevelId> = {
  levels: LEVELS,
  levelForAge,
  goals: GOALS,
  goalTitle: 'Wie lang wird die Kette?',
  levelTitle: (name) => (name ? `Welche Muster für ${name}?` : 'Welche Muster möchtest du?'),
  partnerTitle: 'Wer spielt mit?',
  startLabel: "Los geht's! 🧩",
}

export default function MusterMeisterGame(props: GameProps) {
  return <LevelGame {...props} gameId="muster" title="🧩 Muster-Meister" setup={SETUP}
    renderRound={(config, controls) => <PatternRound config={config} {...controls} />} />
}
