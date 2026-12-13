import { portraitUrl } from '../../art'
import type { Block as BlockData } from '../../model/scale'
import type { Battle, Side } from '../../model/types'
import { Block } from './Block'
import styles from './Scale.module.css'

interface Props {
  battle: Battle
  side: Side
  /** Klötze, die schon stehen (Grundkraft, müde, gefallene Boni) – in Fall-Reihenfolge */
  blocks: BlockData[]
  /** der zuletzt gefallene Klotz (bekommt die Fall-Animation) */
  last: BlockData | null
}

/** Eine Seite der Waage: Wesen oben, Klötze darunter gestapelt, Luftballons (Abzüge) darüber. Am Ende: Sieger jubelt, Verlierer ploppt weg. */
export function Tower({ battle, side, blocks, last }: Props) {
  const me = battle.fighters[side].unit.creature
  const done = battle.step === 2
  const fate = done ? (battle.winner === side ? styles.cheer : styles.away) : ''
  const weights = blocks.filter((b) => b.amount >= 0), balloons = blocks.filter((b) => b.amount < 0)
  return (
    <div className={`${styles.tower} ${side === 0 ? styles.left : styles.right}`}>
      <div className={styles.balloons}>
        {balloons.map((b) => <Block key={b.kind} block={b} battle={battle} fresh={b === last} />)}
      </div>
      <div className={`${styles.creature} ${fate}`}>
        <img src={portraitUrl(me)} alt="" />
        {done && battle.winner !== side && <span className={styles.plopp}>Plopp!</span>}
      </div>
      <div className={styles.stack}>
        {weights.map((b) => <Block key={b.kind} block={b} battle={battle} fresh={b === last} />)}
      </div>
    </div>
  )
}
