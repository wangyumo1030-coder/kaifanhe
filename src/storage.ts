import { defaultSettings, initialDishes, STORAGE_VERSION } from './constants'
import { normalizeAppState } from './backup'
import type { AppState } from './types'

const DB_NAME = 'kaifanhe-db'
const STORE_NAME = 'app'
const STATE_KEY = 'state'
const FALLBACK_KEY = 'kaifanhe-state-v1'

export function createDefaultState(): AppState {
  return {
    version: STORAGE_VERSION,
    dishes: initialDishes.map((dish) => ({ ...dish })),
    settings: { ...defaultSettings },
    history: [],
    totalBoxes: 0,
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'))
  })
}

export async function loadState(): Promise<AppState> {
  try {
    const db = await openDatabase()
    const state = await new Promise<unknown>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(STATE_KEY)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB read failed'))
    })
    db.close()
    if (!state) return createDefaultState()
    return normalizeAppState(state)
  } catch {
    const raw = localStorage.getItem(FALLBACK_KEY)
    if (!raw) return createDefaultState()
    try {
      return normalizeAppState(JSON.parse(raw))
    } catch {
      return createDefaultState()
    }
  }
}

export async function saveState(state: AppState): Promise<void> {
  try {
    const db = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(state, STATE_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB write failed'))
    })
    db.close()
  } catch {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(state))
  }
}

export async function clearStoredState(): Promise<void> {
  try {
    const db = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).delete(STATE_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB delete failed'))
    })
    db.close()
  } catch {
    localStorage.removeItem(FALLBACK_KEY)
  }
}
