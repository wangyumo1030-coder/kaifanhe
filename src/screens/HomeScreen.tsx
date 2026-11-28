import { Check, ChevronRight, PackageOpen, SlidersHorizontal, UtensilsCrossed } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { Reel } from '../components/Reel'
import { displayDishName } from '../constants'
import { dateKey, formatTime, formatToday } from '../date'
import { playSuccess, playTick, vibrate } from '../feedback'
import { buildReelStrip, pickDish } from '../random'
import type { AppSettings, Dish, HistoryEntry } from '../types'

type Phase = 'idle' | 'spinning' | 'result' | 'accepted'

interface HomeScreenProps {
  dishes: Dish[]
  settings: AppSettings
  history: HistoryEntry[]
  totalBoxes: number
  onRecord: (dish: Dish) => string
  onAccept: (entryId: string) => void
  onReroll: (entryId: string) => void
  onGoSettings: () => void
  onGoRecords: () => void
  notify: (text: string) => void
}

function activeDishes(dishes: Dish[]): Dish[] {
  return dishes.filter((dish) => dish.enabled)
}

function idleReel(dishes: Dish[]): { items: Dish[]; center: number } {
  const active = activeDishes(dishes)
  if (active.length === 0) return { items: [], center: 0 }
  const items = [...active, ...active, ...active]
  return { items, center: active.length }
}

const actionLabels: Record<HistoryEntry['action'], string> = {
  pending: '待决定',
  accepted: '就它了',
  reroll: '再开一盒',
}

export function HomeScreen(props: HomeScreenProps) {
  const { dishes, settings, history, totalBoxes, onRecord, onAccept, onReroll, onGoSettings, onGoRecords, notify } = props
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<Dish | null>(null)
  const [entryId, setEntryId] = useState<string | null>(null)
  const [spinKey, setSpinKey] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [reel, setReel] = useState(() => idleReel(dishes))
  const celebrateTimer = useRef(0)
  const finishRef = useRef<() => void>(() => {})
  const finishedRef = useRef(false)
  const resultRef = useRef<Dish | null>(null)

  const active = activeDishes(dishes)
  const activeCount = active.length

  useEffect(() => {
    if (phase === 'idle') setReel(idleReel(dishes))
  }, [dishes, phase])

  const todayKey = dateKey(Date.now())
  const todayCount = history.filter((entry) => dateKey(entry.at) === todayKey).length
  const lastEntry = history[0]
  const modeDish = useMemo(() => [...active].sort((a, b) => b.weight - a.weight)[0], [active])

  function finishRoll() {
    if (finishedRef.current) return
    const chosen = resultRef.current
    if (!chosen) return
    finishedRef.current = true
    setSpinning(false)
    setPhase('result')
    setCelebrate(true)
    window.clearTimeout(celebrateTimer.current)
    celebrateTimer.current = window.setTimeout(() => setCelebrate(false), 1700)
    if (settings.sound) playSuccess()
    if (settings.haptics) void vibrate([16, 42, 26])
    const id = onRecord(chosen)
    setEntryId(id)
  }
  finishRef.current = finishRoll

  useEffect(() => () => window.clearTimeout(celebrateTimer.current), [])

  useEffect(() => {
    if (phase !== 'spinning') return
    let stopped = false
    let timer = 0
    const started = performance.now()
    const tick = () => {
      if (stopped) return
      const elapsed = performance.now() - started
      if (elapsed > 3950) return
      if (settings.sound) playTick()
      const delay = 58 + Math.pow(Math.min(elapsed / 4300, 1), 2.1) * 240
      timer = window.setTimeout(tick, delay)
    }
    timer = window.setTimeout(tick, 40)
    const fallback = window.setTimeout(() => {
      if (!stopped) finishRef.current()
    }, 4800)
    return () => {
      stopped = true
      window.clearTimeout(timer)
      window.clearTimeout(fallback)
    }
  }, [phase, settings.sound])

  function openBox() {
    if (activeCount === 0) {
      notify('菜单里还没有可选的菜，去设置加一道吧')
      return
    }
    const chosen = pickDish(dishes, settings, history)
    if (!chosen) {
      notify('这次没抽出来，再试一下')
      return
    }
    const strip = buildReelStrip(active, chosen)
    finishedRef.current = false
    resultRef.current = chosen
    setResult(chosen)
    setEntryId(null)
    setCelebrate(false)
    setPhase('spinning')
    setSpinning(true)
    setSpinKey((value) => value + 1)
    setReel({ items: strip.items, center: strip.targetIndex })
  }

  function accept() {
    if (!entryId || !result) return
    onAccept(entryId)
    setPhase('accepted')
    notify(`记下了：${displayDishName(result)}`)
  }

  function reroll() {
    if (phase === 'result' && entryId) onReroll(entryId)
    openBox()
  }

  const showResult = (phase === 'result' || phase === 'accepted') && result !== null
  const boxNumber = todayCount + (phase === 'idle' || phase === 'spinning' ? 1 : 0)
  const serial = totalBoxes + (phase === 'idle' || phase === 'spinning' ? 1 : 0)
  const topCount = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>()
    for (const entry of history) {
      const key = entry.dishId || entry.dishName
      const current = counts.get(key)
      if (current) current.count += 1
      else counts.set(key, { name: entry.dishName, count: 1 })
    }
    return [...counts.values()].sort((a, b) => b.count - a.count)[0]
  }, [history])

  const confetti = useMemo(() => (
    Array.from({ length: 18 }, (_, index) => ({
      left: 6 + ((index * 37) % 88),
      delay: (index % 6) * 0.06,
      drift: ((index % 5) - 2) * 26,
      rotate: (index * 47) % 360,
      color: ['#E4572E', '#F2B134', '#7FA650', '#F4A261', '#D96C4A'][index % 5],
    }))
  ), [spinKey])

  return (
    <div className="screen home-screen">
      <AppHeader right={<span className="header-pill">{formatToday()}</span>} />

      <div className="home-hero">
        <h1 className="page-title">开个饭盒</h1>
        <p className="page-sub">
          {showResult
            ? <>叮——今天吃<strong className="sub-strong">{displayDishName(result)}</strong></>
            : '叮——今天交给运气，不空箱，不纠结。'}
        </p>
      </div>

      <div className="home-grid">
        <section className={`reel-stage ${showResult ? 'is-result' : ''}`}>
          <div className="box-meta">
            <PackageOpen size={15} strokeWidth={2} aria-hidden="true" />
            <span>今日第 {boxNumber} 盒 · No.{String(serial).padStart(3, '0')}</span>
            <span className="meta-badge">{activeCount} 道菜{settings.weightMode ? '按权重' : '等概率'}</span>
          </div>

          {reel.items.length > 0 ? (
            <Reel
              items={reel.items}
              centerIndex={reel.center}
              spinning={spinning}
              spinKey={spinKey}
              showWeight={settings.weightMode}
              hotLabel={showResult ? '今天吃这个' : '开一盒试试'}
              onFinish={() => finishRef.current()}
            />
          ) : (
            <div className="reel-empty">
              <span>🍽️</span>
              <p>菜单还空着，先去设置里添几道菜。</p>
              <button type="button" className="button ghost small" onClick={onGoSettings}>去设置</button>
            </div>
          )}

          {celebrate ? (
            <div className="confetti-layer" aria-hidden="true">
              {confetti.map((piece, index) => (
                <span
                  key={`${spinKey}-${index}`}
                  className="confetti-piece"
                  style={{
                    left: `${piece.left}%`,
                    animationDelay: `${piece.delay}s`,
                    background: piece.color,
                    ['--drift' as string]: `${piece.drift}px`,
                    ['--spin' as string]: `${piece.rotate}deg`,
                  }}
                />
              ))}
            </div>
          ) : null}

          <div className={`actions ${phase === 'spinning' ? 'is-busy' : ''}`}>
            {phase === 'idle' ? (
              <button type="button" className="button primary wide" onClick={openBox}>
                <PackageOpen size={21} strokeWidth={2} /> 开一盒
              </button>
            ) : null}
            {phase === 'spinning' ? (
              <button type="button" className="button primary wide" disabled>
                开盒中……
              </button>
            ) : null}
            {phase === 'result' || phase === 'accepted' ? (
              <>
                <button type="button" className="button primary" onClick={accept} disabled={phase === 'accepted'}>
                  {phase === 'accepted' ? <><Check size={20} strokeWidth={2.4} /> 已记下</> : <><Check size={20} strokeWidth={2.4} /> 就它了</>}
                </button>
                <button type="button" className="button secondary" onClick={reroll}>再开一盒</button>
              </>
            ) : null}
          </div>

          <p className="action-hint">
            {phase === 'idle' ? '每盒必出一道菜，不空箱，不白开' : null}
            {phase === 'spinning' ? '正在替你摇…' : null}
            {phase === 'result' ? '满意就记下，不满意再开一盒' : null}
            {phase === 'accepted' ? '已写进记录，安心去干饭吧' : null}
          </p>
        </section>

        <aside className="home-side">
          <button type="button" className="side-card last-box" onClick={lastEntry ? onGoRecords : undefined}>
            {lastEntry ? (
              <>
                <span className="last-thumb">{lastEntry.dishImage ? <img src={lastEntry.dishImage} alt="" /> : lastEntry.dishEmoji}</span>
                <span className="last-main">
                  <span className="last-kicker">上一盒 · {formatTime(lastEntry.at)}</span>
                  <strong>{lastEntry.dishName}</strong>
                </span>
                <span className={`record-pill ${lastEntry.action}`}>{actionLabels[lastEntry.action]}</span>
                <ChevronRight size={16} className="chev" aria-hidden="true" />
              </>
            ) : (
              <>
                <span className="last-thumb">🍱</span>
                <span className="last-main">
                  <span className="last-kicker">上一盒</span>
                  <strong className="last-empty">第一盒还没开，运气在等你</strong>
                </span>
              </>
            )}
          </button>

          <div className="side-card stat-card">
            <div className="stat-three">
              <div><span className="stat-num">{todayCount}</span><span className="stat-label">今天开了</span></div>
              <div><span className="stat-num small">{topCount?.name ?? '—'}</span><span className="stat-label">开出最多</span></div>
              <div><span className="stat-num">{activeCount}</span><span className="stat-label">菜单里</span></div>
            </div>
          </div>

          <div className="mode-line">
            <span className="mode-icon" aria-hidden="true">{settings.weightMode ? <SlidersHorizontal size={16} /> : <UtensilsCrossed size={16} />}</span>
            <span>
              当前：<strong>{settings.weightMode ? '权重模式' : '等概率模式'}</strong>
              {settings.weightMode && modeDish ? <> · {displayDishName(modeDish)} {modeDish.weight}×</> : <> · {activeCount} 道菜一样香</>}
            </span>
            <button type="button" className="link-button" onClick={onGoSettings}>去设置</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
