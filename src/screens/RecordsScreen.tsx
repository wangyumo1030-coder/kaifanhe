import { CalendarDays, ChevronRight, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { ConfirmDialog } from '../components/Modal'
import { dateKey, formatDateLabel, formatMonth, formatTime, sameMonth, streakDays } from '../date'
import type { HistoryEntry } from '../types'

interface RecordsScreenProps {
  history: HistoryEntry[]
  onClear: () => void
  onGoHome: () => void
  notify: (text: string) => void
}

const actionText: Record<HistoryEntry['action'], string> = {
  pending: '待决定',
  accepted: '就它了',
  reroll: '再开一盒',
}

export function RecordsScreen({ history, onClear, onGoHome, notify }: RecordsScreenProps) {
  const [confirming, setConfirming] = useState(false)
  const now = Date.now()

  const monthCount = history.filter((entry) => sameMonth(entry.at, now)).length
  const streak = streakDays(history.map((entry) => entry.at))
  const topDish = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>()
    for (const entry of history) {
      const key = entry.dishId || entry.dishName
      const current = counts.get(key)
      if (current) current.count += 1
      else counts.set(key, { name: entry.dishName, count: 1 })
    }
    return [...counts.values()].sort((a, b) => b.count - a.count)[0]
  }, [history])

  const groups = useMemo(() => {
    const map = new Map<string, HistoryEntry[]>()
    const sorted = [...history].sort((a, b) => b.at - a.at)
    for (const entry of sorted) {
      const key = dateKey(entry.at)
      const list = map.get(key)
      if (list) list.push(entry)
      else map.set(key, [entry])
    }
    return [...map.entries()].map(([key, entries]) => ({
      key,
      label: formatDateLabel(entries[0].at),
      count: entries.length,
      entries,
    }))
  }, [history])

  function clear() {
    setConfirming(false)
    onClear()
    notify('记录已清空，菜单和设置还在')
  }

  return (
    <div className="screen records-screen">
      <div className="screen-narrow">
        <AppHeader right={<span className="header-pill">{formatMonth()}</span>} />
        <h1 className="page-title">开饭记录</h1>
        <p className="page-sub">每次交给运气，都给你记着。</p>

        <div className="record-stat">
          <div><span className="stat-num">{monthCount}</span><span className="stat-label">本月开盒</span></div>
          <div><span className="stat-num small">{topDish?.name ?? '—'}</span><span className="stat-label">开出最多</span></div>
          <div><span className="stat-num">{streak}<em>天</em></span><span className="stat-label">连续开饭</span></div>
        </div>

        {history.length === 0 ? (
          <div className="empty-card">
            <span className="empty-emoji">🍱</span>
            <strong>还没有开饭记录</strong>
            <p>去开第一盒，今天吃什么就有着落了。</p>
            <button type="button" className="button primary" onClick={onGoHome}>去开一盒</button>
          </div>
        ) : (
          <>
            {groups.map((group, groupIndex) => (
              <section className="record-group" key={group.key}>
                <div className="section-head">
                  <span>{groupIndex === 0 ? `${group.label} · ${group.count} 盒` : `${group.label} · ${group.count} 盒`}</span>
                  {groupIndex === 0 ? <span className="section-hint">按时间倒序</span> : <span className="section-date">{group.key.replaceAll('-', '.')}</span>}
                </div>
                <div className="group-card">
                  {group.entries.map((entry) => (
                    <div className="record-row" key={entry.id}>
                      <time className="record-time">{formatTime(entry.at)}</time>
                      <span className="record-thumb">
                        {entry.dishImage ? <img src={entry.dishImage} alt="" /> : entry.dishEmoji}
                      </span>
                      <span className="record-main">
                        <strong>{entry.dishName}</strong>
                        <small>第 {entry.boxNumber} 盒 · {actionText[entry.action]}</small>
                      </span>
                      <span className={`record-pill ${entry.action}`}>{actionText[entry.action]}</span>
                      <ChevronRight size={15} className="chev" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <div className="records-foot">
              <span><CalendarDays size={14} /> 记录只保存在这台设备，可在设置里导入导出</span>
              <button type="button" className="link-button danger-text" onClick={() => setConfirming(true)}>
                <Trash2 size={14} /> 清空记录
              </button>
            </div>
          </>
        )}

        {history.length === 0 ? (
          <div className="records-foot plain">
            <span><CalendarDays size={14} /> 记录只保存在这台设备，可在设置里导入导出</span>
          </div>
        ) : null}
      </div>

      {confirming ? (
        <ConfirmDialog
          title="清空开饭记录"
          message="会删掉所有开盒记录，菜单、图片和设置不会受影响。确定要清空吗？"
          confirmText="清空记录"
          danger
          onConfirm={clear}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </div>
  )
}
