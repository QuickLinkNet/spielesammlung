import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../core/api/endpoints'
import { errorMessage } from '../../core/api/client'
import { useAuth } from '../../core/auth/context'
import type { AccountInput, AdminAccount } from '../../core/types'

/** Lädt die Verwaltungsliste und kapselt alle Konto-Aktionen. */
export function useAdminAccounts() {
  const { reload } = useAuth()
  const [accounts, setAccounts] = useState<AdminAccount[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setAccounts(await adminApi.accounts())
      setLoadError(null)
    } catch (e) {
      setLoadError(errorMessage(e, 'Konten konnten nicht geladen werden.'))
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh()
  }, [refresh])

  /** Nach jeder Änderung: Liste + Anmeldebildschirm aktualisieren. */
  const after = useCallback(async () => {
    await Promise.all([refresh(), reload()])
  }, [refresh, reload])

  const create = useCallback(async (input: AccountInput & { pin: string }) => {
    await adminApi.create(input)
    await after()
  }, [after])

  const update = useCallback(async (id: number, input: AccountInput) => {
    await adminApi.update(id, input)
    await after()
  }, [after])

  const setPin = useCallback(async (id: number, pin: string) => {
    await adminApi.setPin(id, pin)
    await refresh()
  }, [refresh])

  const remove = useCallback(async (id: number) => {
    await adminApi.remove(id)
    await after()
  }, [after])

  return { accounts, loadError, create, update, setPin, remove }
}
