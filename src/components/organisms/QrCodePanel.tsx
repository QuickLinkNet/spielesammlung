import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import './parents.css'

/** Zeigt den QR-Code zur Startseite dieser App (aktuelle Adresse ohne #-Route). */
export function QrCodePanel() {
  const url = window.location.href.split('#')[0]
  const [dataUrl, setDataUrl] = useState('')

  useEffect(() => {
    QRCode.toDataURL(url, { width: 360, margin: 1, color: { dark: '#2b2250' } }).then(setDataUrl)
  }, [url])

  return (
    <div className="qr-panel">
      {dataUrl && <img src={dataUrl} alt="QR-Code zur Spielewelt" />}
      <div>
        <p>Mit der Tablet-Kamera scannen:</p>
        <code>{url}</code>
        <p className="muted">Tipp: im Browser „Zum Startbildschirm hinzufügen“, dann startet die Spielewelt wie eine App.</p>
      </div>
    </div>
  )
}
