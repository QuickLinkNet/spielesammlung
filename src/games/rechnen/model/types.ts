import type { LevelConfig } from '../../sdk/LevelSetup'
import type { LevelId } from './levels'

export type RocketConfig = LevelConfig<LevelId>
export type RocketPlayer = RocketConfig['players'][number]
