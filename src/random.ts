import type { AppSettings, Dish, HistoryEntry } from './types'

export type RandomSource = () => number

export function secureRandom(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const values = new Uint32Array(1)
    crypto.getRandomValues(values)
    return values[0] / 0x100000000
  }
  return Math.random()
}

export function pickDish(
  dishes: Dish[],
  settings: AppSettings,
  history: HistoryEntry[],
  random: RandomSource = secureRandom,
): Dish | null {
  const active = dishes.filter((dish) => dish.enabled)
  if (active.length === 0) return null

  let pool = active
  if (settings.avoidRepeat && history.length > 0 && active.length > 1) {
    const lastDishId = history[0]?.dishId
    const withoutLast = active.filter((dish) => dish.id !== lastDishId)
    if (withoutLast.length > 0) pool = withoutLast
  }

  const recentIds = new Set(history.slice(0, 3).map((entry) => entry.dishId))
  const weights = pool.map((dish) => {
    let weight = settings.weightMode ? dish.weight : 1
    if (settings.recentDownweight && recentIds.has(dish.id)) weight *= 0.45
    return weight
  })

  return weightedPick(pool, weights, random)
}

export function weightedPick<T>(items: T[], weights: number[], random: RandomSource): T | null {
  if (items.length === 0) return null
  const total = weights.reduce((sum, weight) => sum + Math.max(0, weight), 0)
  if (total <= 0) return items[0] ?? null

  let ticket = Math.min(Math.max(random(), 0), 0.999999999999) * total
  for (let index = 0; index < items.length; index += 1) {
    ticket -= Math.max(0, weights[index] ?? 0)
    if (ticket < 0) return items[index] ?? null
  }
  return items[items.length - 1] ?? null
}

export function buildReelStrip(dishes: Dish[], chosen: Dish, random: RandomSource = secureRandom): { items: Dish[]; targetIndex: number } {
  const length = 38
  const targetIndex = 31
  const items: Dish[] = []
  for (let index = 0; index < length; index += 1) {
    const source = dishes[Math.floor(random() * dishes.length) % dishes.length] ?? chosen
    items.push(source)
  }
  items[targetIndex] = chosen
  return { items, targetIndex }
}
