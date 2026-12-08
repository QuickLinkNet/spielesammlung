import type { CSSProperties } from 'react'
import { SpeakButton } from '../../../../components/atoms/SpeakButton'
import { portraitUrl } from '../../art'
import { ABILITIES, ABILITIES_ACTIVE } from '../../config/abilities'
import { creatureById } from '../../config/creatures'
import { ELEMENTS } from '../../config/elements'
import styles from './CreatureInfo.module.css'

/** Das zuletzt angetippte Wesen: Element und Fähigkeit in Worten, zum Vorlesen. */
export function CreatureInfo({ id }: { id: string }) {
  const c = creatureById(id), e = ELEMENTS[c.element], a = ABILITIES[c.ability]
  return (
    <section className={styles.info} style={{ '--el': e.color } as CSSProperties} aria-live="polite">
      <img src={portraitUrl(c)} alt="" draggable={false} />
      <div>
        <b>{c.name} <span className={styles.el}>{e.icon} {e.name}</span></b>
        <p><strong>{a.icon} {a.name}</strong> {!ABILITIES_ACTIVE && <em>bald</em>}<br />{a.text}</p>
      </div>
      <SpeakButton text={`${c.name}. ${e.name}. ${a.name}: ${a.text}`} label={`${c.name} vorlesen`} />
    </section>
  )
}
