import type { LevelConfig } from '../../sdk/LevelSetup'
import type { PatternLevelId } from './levels'

export type PatternConfig = LevelConfig<PatternLevelId>
export type PatternPlayer = PatternConfig['players'][number]
