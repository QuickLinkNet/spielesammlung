import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ConfirmDialog } from '../../components/organisms/ConfirmDialog'
import { ToastStack } from '../../components/organisms/ToastStack'
import type { ToastItem } from '../../components/organisms/ToastStack'
import { FeedbackContext } from './context'
import type { ConfirmOptions, FeedbackState, ToastTone } from './context'

interface PendingConfirm extends ConfirmOptions {
  resolve: (ok: boolean) => void
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [pending, setPending] = useState<PendingConfirm | null>(null)
  const nextId = useRef(1)

  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = nextId.current++
    setToasts((list) => [...list.slice(-2), { id, message, tone }])
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500)
  }, [])

  const confirm = useCallback(
    (options: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ ...options, resolve })),
    [],
  )

  const close = (ok: boolean) => {
    pending?.resolve(ok)
    setPending(null)
  }

  const value = useMemo<FeedbackState>(() => ({ toast, confirm }), [toast, confirm])
  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} />
      {pending && <ConfirmDialog {...pending} onClose={close} />}
    </FeedbackContext.Provider>
  )
}
