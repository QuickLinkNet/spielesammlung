import { createContext, useContext } from 'react'

export type ToastTone = 'success' | 'error' | 'info'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  /** Text des Nein-Knopfs (Standard „Abbrechen“) */
  cancelLabel?: string
  /** große Knöpfe (für Kinder mitten im Spiel) */
  big?: boolean
  danger?: boolean
}

export interface FeedbackState {
  toast: (message: string, tone?: ToastTone) => void
  confirm: (options: ConfirmOptions) => Promise<boolean>
}

export const FeedbackContext = createContext<FeedbackState | null>(null)

/** Toasts + Bestätigungsdialoge statt alert()/confirm() des Browsers. */
export function useFeedback(): FeedbackState {
  const ctx = useContext(FeedbackContext)
  if (!ctx) throw new Error('useFeedback muss innerhalb von FeedbackProvider verwendet werden')
  return ctx
}
