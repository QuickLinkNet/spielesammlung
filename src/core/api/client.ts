const TOKEN_KEY = 'spielewelt.token'

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const tokenStore = {
  get: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set: (token: string | null): void => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    } catch {
      // Privater Modus: Anmeldung gilt dann nur bis zum Neuladen.
    }
  },
}

let onUnauthorized: (() => void) | null = null

/** AuthProvider meldet sich hier an: abgelaufene Sitzung → zurück zum Login. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

const TIMEOUT_MS = 12000

/** Relativer Pfad: läuft in jedem Unterordner (z. B. /apps/spiele/) und lokal über den Vite-Proxy. */
export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (token) headers['X-Auth-Token'] = token

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(`api/${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    })
  } catch {
    throw new ApiError(0, 'OFFLINE', 'Keine Verbindung zum Server.')
  } finally {
    window.clearTimeout(timer)
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token && path !== 'auth/login') onUnauthorized?.()
    throw new ApiError(res.status, data?.error?.code ?? 'ERROR', data?.error?.message ?? 'Unbekannter Fehler.')
  }
  return data as T
}

export function errorMessage(error: unknown, fallback = 'Das hat nicht geklappt.'): string {
  return error instanceof ApiError ? error.message : fallback
}
