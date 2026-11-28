export type Weight = 1 | 2 | 3

export interface Dish {
  id: string
  name: string
  qty: number
  emoji: string
  image?: string
  enabled: boolean
  weight: Weight
  createdAt: number
}

export interface AppSettings {
  weightMode: boolean
  avoidRepeat: boolean
  recentDownweight: boolean
  sound: boolean
  haptics: boolean
}

export type HistoryAction = 'pending' | 'accepted' | 'reroll'

export interface HistoryEntry {
  id: string
  dishId: string
  dishName: string
  dishEmoji: string
  dishImage?: string
  at: number
  boxNumber: number
  action: HistoryAction
}

export interface AppState {
  version: 1
  dishes: Dish[]
  settings: AppSettings
  history: HistoryEntry[]
  totalBoxes: number
}

export type ScreenName = 'home' | 'records' | 'settings'
