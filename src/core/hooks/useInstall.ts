import { useEffect, useState } from 'react'
import { canPrompt, isIos, isStandalone, onInstallChange } from '../install'

/** Soll "App installieren" angeboten werden – und wie (Android-Dialog oder iPad-Anleitung)? */
export function useInstall(): 'prompt' | 'ios' | null {
  const [, refresh] = useState(0)
  useEffect(() => onInstallChange(() => refresh((n) => n + 1)), [])
  if (isStandalone()) return null
  if (canPrompt()) return 'prompt'
  return isIos() ? 'ios' : null
}
