import type { LevelConfig } from '../../sdk/LevelSetup'
import type { ZooLevelId } from './levels'

export type ZooConfig = LevelConfig<ZooLevelId>
export type ZooPlayer = ZooConfig['players'][number]

/** Für die Sprachausgabe: "HUND" → "Hund" (sonst buchstabiert die Stimme manchmal) */
export const spoken = (word: string) => word[0] + word.slice(1).toLowerCase()
