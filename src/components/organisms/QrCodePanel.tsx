import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import styles from './QrCodePanel.module.css'

/** QR-Code zur Startseite dieser App (aktuelle Adresse ohne #-Route). */
export function QrCodePanel() {
  const url = window.location.href.split('#')[0]
  const [dataUrl, setDataUrl] = useState('')

  useEffect(() => {
    let alive = true
    QRCode.toDataURL(url, { width: 360, margin: 1, color: { dark: '#2b2250' } })
      .then((d) => alive && setDataUrl(d))
      .catch(() => undefined)
    return () => { alive = false }
  }, [url])

  return (
    <div className={styles.panel}>
      {dataUrl && <img className={styles.code} src={dataUrl} alt="QR-Code zur Spielewelt" />}
      <div className={styles.text}>
        <p>Mit der Tablet-Kamera scannen:</p>
        <code className={styles.url}>{url}</code>
        <p className={styles.hint}>Tipp: im Browser „Zum Startbildschirm hinzufügen“ – dann startet die Spielewelt wie eine App.</p>
      </div>
    </div>
  )
}
