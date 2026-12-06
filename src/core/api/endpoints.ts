import { request } from './client'
import type { AccountInput, AdminAccount, PlayerResult, StatsMap, User } from '../types'

export const systemApi = {
  status: () => request<{ ready: boolean }>('GET', 'status'),
}

export const authApi = {
  accounts: () => request<{ accounts: User[] }>('GET', 'accounts').then((r) => r.accounts),
  login: (userId: number, pin: string) => request<{ token: string; user: User }>('POST', 'auth/login', { userId, pin }),
  logout: () => request('POST', 'auth/logout'),
  me: () => request<{ user: User }>('GET', 'auth/me').then((r) => r.user),
}

export const statsApi = {
  all: () => request<{ stats: StatsMap }>('GET', 'stats').then((r) => r.stats),
  record: (gameId: string, results: PlayerResult[], effort?: number) =>
    request('POST', 'results', { gameId, results, effort }),
  reset: (userId?: number) => request('DELETE', `admin/stats${userId ? `?userId=${userId}` : ''}`),
}

/** "Stufe wächst mit": levels[userId][gameId] = Stufen-ID */
export type LevelMap = Record<string, Record<string, string>>

export const levelsApi = {
  all: () => request<{ levels: LevelMap }>('GET', 'levels').then((r) => r.levels),
  save: (gameId: string, levels: Record<number, string>) => request('PUT', `levels/${gameId}`, { levels }),
}

export const settingsApi = {
  get: () => request<{ disabledGames: string[] }>('GET', 'settings').then((r) => r.disabledGames),
  save: (disabledGames: string[]) =>
    request<{ disabledGames: string[] }>('PUT', 'admin/settings', { disabledGames }).then((r) => r.disabledGames),
}

export const adminApi = {
  accounts: () => request<{ accounts: AdminAccount[] }>('GET', 'admin/accounts').then((r) => r.accounts),
  create: (input: AccountInput & { pin: string }) =>
    request<{ account: AdminAccount }>('POST', 'admin/accounts', input).then((r) => r.account),
  update: (id: number, input: AccountInput) =>
    request<{ account: AdminAccount }>('PUT', `admin/accounts/${id}`, input).then((r) => r.account),
  setPin: (id: number, pin: string) =>
    request<{ account: AdminAccount }>('PUT', `admin/accounts/${id}/pin`, { pin }).then((r) => r.account),
  remove: (id: number) => request('DELETE', `admin/accounts/${id}`),
  reorder: (ids: number[]) => request('PUT', 'admin/accounts/order', { ids }),
}

/** Sticker-Album: stickers[userId][stickerId] = Anzahl */
export type StickerCounts = Record<string, Record<string, number>>

export const stickersApi = {
  all: () => request<{ stickers: StickerCounts }>('GET', 'stickers').then((r) => r.stickers),
  add: (gifts: Record<number, string[]>) => request('POST', 'stickers', { gifts }),
}
