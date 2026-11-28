import { describe, expect, it } from 'vitest'
import { createBackup, parseBackup } from './backup'
import { defaultSettings, initialDishes } from './constants'
import type { AppState } from './types'

const state: AppState = {
  version: 1,
  dishes: initialDishes,
  settings: defaultSettings,
  history: [
    {
      id: 'h1',
      dishId: 'malatang',
      dishName: '麻辣烫',
      dishEmoji: '🌶️',
      at: Date.now(),
      boxNumber: 1,
      action: 'accepted',
    },
  ],
  totalBoxes: 1,
}

describe('backup', () => {
  it('round-trips an app state', () => {
    const parsed = parseBackup(createBackup(state))
    expect(parsed.totalBoxes).toBe(1)
    expect(parsed.history[0]?.dishName).toBe('麻辣烫')
    expect(parsed.dishes).toHaveLength(8)
  })

  it('rejects malformed JSON', () => {
    expect(() => parseBackup('{oops')).toThrow('备份文件不是有效 JSON')
  })

  it('rejects a file that is not an 开饭盒 backup', () => {
    expect(() => parseBackup(JSON.stringify({ hello: 'world' }))).toThrow('不是开饭盒备份')
  })

  it('drops invalid history entries and repairs missing settings', () => {
    const parsed = parseBackup(
      JSON.stringify({
        app: 'kaifanhe',
        version: 1,
        state: {
          version: 1,
          dishes: [{ id: 'a', name: '饺子', qty: 1, emoji: '🥟', enabled: true, weight: 1, createdAt: 1 }],
          settings: { weightMode: true },
          history: [{ bad: true }],
          totalBoxes: 3,
        },
      }),
    )
    expect(parsed.dishes).toHaveLength(1)
    expect(parsed.settings.weightMode).toBe(true)
    expect(parsed.settings.avoidRepeat).toBe(defaultSettings.avoidRepeat)
    expect(parsed.history).toHaveLength(0)
  })
})
