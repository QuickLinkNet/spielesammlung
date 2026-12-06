import type { GameProps } from '../sdk/types'
import { LevelGame } from '../sdk/LevelGame'
import type { LevelSetupOptions } from '../sdk/LevelSetup'
import { GOALS, LEVELS, levelForAge } from './model/levels'
import type { LevelId } from './model/levels'
import { RocketRound } from './modes/RocketRound'

const SETUP: LevelSetupOptions<LevelId> = {
  levels: LEVELS,
  levelForAge,
  goals: GOALS,
  goalTitle: 'Wie viele Aufgaben bis zum Mond?',
  levelTitle: (name) => (name ? `Was rechnet ${name}?` : 'Was möchtest du rechnen?'),
  partnerTitle: 'Wer fliegt mit?',
  startLabel: 'Abheben! 🚀',
}

export default function RechenRaketeGame(props: GameProps) {
  return <LevelGame {...props} gameId="rechnen" title="🚀 Rechen-Rakete" setup={SETUP}
    renderRound={(config, controls) => <RocketRound config={config} {...controls} />} />
}
