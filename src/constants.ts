import type { AppSettings, Dish } from './types'

export const APP_NAME = '开饭盒'
export const APP_SUBTITLE = '奶油食堂 · 本地版'
export const STORAGE_VERSION = 1 as const

const now = Date.now()

export const initialDishes: Dish[] = [
  { id: 'chicken-mo', name: '鸡子炒馍', qty: 1, emoji: '🍳', enabled: true, weight: 1, createdAt: now + 1 },
  { id: 'malatang', name: '麻辣烫', qty: 1, emoji: '🌶️', enabled: true, weight: 1, createdAt: now + 2 },
  { id: 'dumpling', name: '饺子', qty: 1, emoji: '🥟', enabled: true, weight: 1, createdAt: now + 3 },
  { id: 'lamb-soup', name: '羊汤', qty: 1, emoji: '🍲', enabled: true, weight: 1, createdAt: now + 4 },
  { id: 'hot-dry-noodle', name: '热干面', qty: 1, emoji: '🍜', enabled: true, weight: 1, createdAt: now + 5 },
  { id: 'roujiamo', name: '肉夹馍', qty: 2, emoji: '🥙', enabled: true, weight: 1, createdAt: now + 6 },
  { id: 'private-kitchen', name: '私房菜', qty: 1, emoji: '🥘', enabled: true, weight: 1, createdAt: now + 7 },
  { id: 'burger', name: '汉堡', qty: 1, emoji: '🍔', enabled: true, weight: 1, createdAt: now + 8 },
]

export const defaultSettings: AppSettings = {
  weightMode: false,
  avoidRepeat: true,
  recentDownweight: false,
  sound: true,
  haptics: true,
}

export const emojiChoices = ['🍳', '🌶️', '🥟', '🍲', '🍜', '🥙', '🥘', '🍔', '🍚', '🍛', '🍱', '🍣', '🍕', '🍗', '🥗', '🍰']

export function displayDishName(dish: Pick<Dish, 'name' | 'qty'>): string {
  return dish.qty > 1 ? `${dish.name} ×${dish.qty}` : dish.name
}
