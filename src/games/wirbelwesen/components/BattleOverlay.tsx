import { styleOf } from '../config/elements'
import type { Battle } from '../model/types'
import type { Names } from '../play/messages'
import { Scale } from './battle/Scale'
import { ElementDuel } from './ElementDuel'
import styles from './BattleOverlay.module.css'

/**
 * Kampf auf einer Platte als Waage: Grundkraft steht, Boni fallen als Klötze, die Waage kippt zum Sieger,
 * der Verlierer ploppt weg. Element-Duell fliegt darüber. Tippen = nächster Schritt sofort (onTap).
 */
export function BattleOverlay({ battle, names, onTap }: { battle: Battle; names: Names; onTap?: () => void }) {
  return (
    <div className={styles.backdrop} role="dialog" aria-live="polite" aria-label="Kampf" onClick={onTap}>
      <div className={styles.card}>
        <h2>Kampf auf der {styleOf(battle.plate.kind).name}-Platte!</h2>
        <div className={styles.vs}>
          <Scale battle={battle} names={names} />
          {battle.step > 0 && <ElementDuel battle={battle} />}
        </div>
      </div>
    </div>
  )
}
