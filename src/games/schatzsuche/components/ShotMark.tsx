import type { Shot } from '../model/map'
import styles from './Hunt.module.css'

/** Inhalt eines abgesuchten Feldes: 💰 gefunden, Zahl mit 📡 = Schätze daneben, 🌊 nichts. */
export function ShotMark({ shot }: { shot: Shot }) {
  if (shot.hit) return <>💰</>
  if (shot.near) return <span>{shot.near}<span className={styles.near}>📡</span></span>
  return <>🌊</>
}

/** Ein verstecktes, (noch) nicht gefundenes Versteck – blass. */
export function HiddenMark() {
  return <span className={styles.mine}>💰</span>
}
