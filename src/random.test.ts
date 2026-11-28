import { describe, expect, it } from 'vitest'
import type { AppSettings, Dish, HistoryEntry } from './types'
import { pickDish } from './random'

const settings: AppSettings = {
  weightMode: false,
  avoidRepeat: false,
  recentDownweight: false,
  sound: false,
  haptics: false,
}

function dish(id: string, weight: Dish['weight'] = 1, enabled = true): Dish {
  return { id, name: id, qty: 1, emoji: '🍚', enabled, weight, createdAt: 1 }
}

function history(...ids: string[]): HistoryEntry[] {
  return ids.map((dishId, index) => ({
    id: String(index),
    dishId,
    dishName: dishId,
    dishEmoji: '🍚',
    at: 1000 - index,
    boxNumber: 10 - index,
    action: 'accepted',
  }))
}

describe('pickDish', () => {
  it('returns null when every dish is disabled', () => {
    expect(pickDish([dish('a', 1, false)], settings, [], () => 0.5)).toBeNull()
  })

  it('uses equal probability when weight mode is off', () => {
    const dishes = [dish('a', 1), dish('b', 3), dish('c', 2)]
    expect(pickDish(dishes, settings, [], () => 0)?.id).toBe('a')
    expect(pickDish(dishes, settings, [], () => 0.34)?.id).toBe('b')
    expect(pickDish(dishes, settings, [], () => 0.99)?.id).toBe('c')
  })

  it('uses 1x / 2x / 3x weights when weight mode is on', () => {
    const dishes = [dish('a', 1), dish('b', 2), dish('c', 3)]
    const weighted = { ...settings, weightMode: true }
    expect(pickDish(dishes, weighted, [], () => 0.16)?.id).toBe('a')
    expect(pickDish(dishes, weighted, [], () => 0.17)?.id).toBe('b')
    expect(pickDish(dishes, weighted, [], () => 0.5)?.id).toBe('c')
  })

  it('excludes the previous dish when avoidRepeat is on', () => {
    const dishes = [dish('a'), dish('b'), dish('c')]
    const avoid = { ...settings, avoidRepeat: true }
    expect(pickDish(dishes, avoid, history('a'), () => 0)?.id).toBe('b')
    expect(pickDish(dishes, avoid, history('a'), () => 0.99)?.id).toBe('c')
  })

  it('allows the last dish when it is the only active choice', () => {
    const avoid = { ...settings, avoidRepeat: true }
    expect(pickDish([dish('a')], avoid, history('a'), () => 0)?.id).toBe('a')
  })

  it('downweights dishes from the last three boxes', () => {
    const dishes = [dish('a'), dish('b')]
    const downweight = { ...settings, recentDownweight: true }
    expect(pickDish(dishes, downweight, history('a'), () => 0.6)?.id).toBe('b')
    expect(pickDish(dishes, downweight, history('a'), () => 0.2)?.id).toBe('a')
  })
})
