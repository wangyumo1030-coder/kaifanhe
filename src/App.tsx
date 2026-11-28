import { Soup } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Nav } from './components/Nav'
import { displayDishName } from './constants'
import { HomeScreen } from './screens/HomeScreen'
import { RecordsScreen } from './screens/RecordsScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { loadState, saveState } from './storage'
import type { AppSettings, AppState, Dish, HistoryEntry, ScreenName } from './types'

function uid(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return `${prefix}-${crypto.randomUUID()}`
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

interface Toast {
  id: number
  text: string
}

export default function App() {
  const [state, setState] = useState<AppState | null>(null)
  const [screen, setScreen] = useState<ScreenName>('home')
  const [toast, setToast] = useState<Toast | null>(null)
  const toastTimer = useRef(0)

  useEffect(() => {
    let mounted = true
    loadState().then((loaded) => {
      if (mounted) setState(loaded)
    })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!state) return
    const timer = window.setTimeout(() => { void saveState(state) }, 150)
    return () => window.clearTimeout(timer)
  }, [state])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const notify = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text })
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const recordBox = useCallback((dish: Dish): string => {
    const id = uid('box')
    const at = Date.now()
    setState((prev) => {
      if (!prev) return prev
      const entry: HistoryEntry = {
        id,
        dishId: dish.id,
        dishName: displayDishName(dish),
        dishEmoji: dish.emoji,
        dishImage: dish.image,
        at,
        boxNumber: prev.totalBoxes + 1,
        action: 'pending',
      }
      return { ...prev, history: [entry, ...prev.history], totalBoxes: prev.totalBoxes + 1 }
    })
    return id
  }, [])

  const setAction = useCallback((id: string, action: HistoryEntry['action']) => {
    setState((prev) => {
      if (!prev) return prev
      return { ...prev, history: prev.history.map((entry) => (entry.id === id ? { ...entry, action } : entry)) }
    })
  }, [])

  const acceptEntry = useCallback((id: string) => setAction(id, 'accepted'), [setAction])
  const rerollEntry = useCallback((id: string) => setAction(id, 'reroll'), [setAction])

  const saveDish = useCallback((dish: Dish) => {
    setState((prev) => {
      if (!prev) return prev
      const exists = prev.dishes.some((item) => item.id === dish.id)
      return {
        ...prev,
        dishes: exists ? prev.dishes.map((item) => (item.id === dish.id ? dish : item)) : [...prev.dishes, dish],
      }
    })
  }, [])

  const deleteDish = useCallback((id: string) => {
    setState((prev) => (prev ? { ...prev, dishes: prev.dishes.filter((dish) => dish.id !== id) } : prev))
  }, [])

  const moveDish = useCallback((id: string, direction: -1 | 1) => {
    setState((prev) => {
      if (!prev) return prev
      const index = prev.dishes.findIndex((dish) => dish.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= prev.dishes.length) return prev
      const dishes = [...prev.dishes]
      const [item] = dishes.splice(index, 1)
      dishes.splice(target, 0, item)
      return { ...prev, dishes }
    })
  }, [])

  const changeSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => (prev ? { ...prev, settings: { ...prev.settings, ...patch } } : prev))
  }, [])

  const replaceState = useCallback((next: AppState) => setState(next), [])

  const clearHistory = useCallback(() => {
    setState((prev) => (prev ? { ...prev, history: [] } : prev))
  }, [])

  if (!state) {
    return (
      <div className="app-shell loading-shell">
        <div className="splash">
          <span className="brand-logo big" aria-hidden="true"><Soup size={34} strokeWidth={1.7} /></span>
          <strong>开饭盒</strong>
          <span>正在把饭盒摆好…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="app-frame">
        <div className="screen-panel" hidden={screen !== 'home'}>
          <HomeScreen
            dishes={state.dishes}
            settings={state.settings}
            history={state.history}
            totalBoxes={state.totalBoxes}
            onRecord={recordBox}
            onAccept={acceptEntry}
            onReroll={rerollEntry}
            onGoSettings={() => setScreen('settings')}
            onGoRecords={() => setScreen('records')}
            notify={notify}
          />
        </div>
        <div className="screen-panel" hidden={screen !== 'records'}>
          <RecordsScreen
            history={state.history}
            onClear={clearHistory}
            onGoHome={() => setScreen('home')}
            notify={notify}
          />
        </div>
        <div className="screen-panel" hidden={screen !== 'settings'}>
          <SettingsScreen
            state={state}
            onSaveDish={saveDish}
            onDeleteDish={deleteDish}
            onMoveDish={moveDish}
            onSettingsChange={changeSettings}
            onReplaceState={replaceState}
            notify={notify}
          />
        </div>
      </div>

      <Nav active={screen} onChange={setScreen} />

      {toast ? (
        <div className="toast" role="status" key={toast.id}>{toast.text}</div>
      ) : null}
    </div>
  )
}
