import { defaultSettings, STORAGE_VERSION } from './constants'
import type { AppSettings, AppState, Dish, HistoryAction, HistoryEntry, Weight } from './types'

interface BackupEnvelope {
  app: 'kaifanhe'
  version: 1
  exportedAt: string
  state: AppState
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function number(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function weight(value: unknown): Weight {
  return value === 2 || value === 3 ? value : 1
}

function action(value: unknown): HistoryAction {
  return value === 'accepted' || value === 'reroll' ? value : 'pending'
}

function normalizeDish(value: unknown, index: number): Dish | null {
  if (!isObject(value)) return null
  const name = text(value.name).trim()
  if (!name) return null
  return {
    id: text(value.id, `dish-${index}`),
    name,
    qty: Math.max(1, Math.round(number(value.qty, 1))),
    emoji: text(value.emoji, '🍚'),
    image: text(value.image) || undefined,
    enabled: bool(value.enabled, true),
    weight: weight(value.weight),
    createdAt: number(value.createdAt, Date.now() + index),
  }
}

function normalizeSettings(value: unknown): AppSettings {
  const source = isObject(value) ? value : {}
  return {
    weightMode: bool(source.weightMode, defaultSettings.weightMode),
    avoidRepeat: bool(source.avoidRepeat, defaultSettings.avoidRepeat),
    recentDownweight: bool(source.recentDownweight, defaultSettings.recentDownweight),
    sound: bool(source.sound, defaultSettings.sound),
    haptics: bool(source.haptics, defaultSettings.haptics),
  }
}

function normalizeHistory(value: unknown, index: number): HistoryEntry | null {
  if (!isObject(value) || !text(value.dishName).trim()) return null
  return {
    id: text(value.id, `history-${index}`),
    dishId: text(value.dishId),
    dishName: text(value.dishName),
    dishEmoji: text(value.dishEmoji, '🍚'),
    dishImage: text(value.dishImage) || undefined,
    at: number(value.at, Date.now() - index),
    boxNumber: Math.max(1, Math.round(number(value.boxNumber, index + 1))),
    action: action(value.action),
  }
}

export function normalizeAppState(value: unknown): AppState {
  const source = isObject(value) ? value : {}
  const dishes = Array.isArray(source.dishes)
    ? source.dishes.map(normalizeDish).filter((dish): dish is Dish => dish !== null)
    : []
  const history = Array.isArray(source.history)
    ? source.history.map(normalizeHistory).filter((entry): entry is HistoryEntry => entry !== null)
    : []
  const highestBox = history.reduce((max, entry) => Math.max(max, entry.boxNumber), 0)
  return {
    version: STORAGE_VERSION,
    dishes,
    settings: normalizeSettings(source.settings),
    history,
    totalBoxes: Math.max(highestBox, Math.max(0, Math.round(number(source.totalBoxes, 0)))),
  }
}

export function createBackup(state: AppState): string {
  const envelope: BackupEnvelope = {
    app: 'kaifanhe',
    version: STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    state,
  }
  return JSON.stringify(envelope, null, 2)
}

export function parseBackup(raw: string): AppState {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('备份文件不是有效 JSON')
  }

  if (!isObject(parsed) || parsed.app !== 'kaifanhe' || !isObject(parsed.state)) {
    throw new Error('这不是开饭盒备份')
  }

  return normalizeAppState(parsed.state)
}
