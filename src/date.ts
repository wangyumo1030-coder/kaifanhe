export function dateKey(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(timestamp))
}

export function formatDateLabel(timestamp: number): string {
  const target = new Date(timestamp)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (dateKey(timestamp) === dateKey(today.getTime())) return '今天'
  if (dateKey(timestamp) === dateKey(yesterday.getTime())) return '昨天'
  return new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(target)
}

export function formatMonth(timestamp = Date.now()): string {
  return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long' }).format(new Date(timestamp))
}

export function formatToday(): string {
  const now = new Date()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`
}

export function sameMonth(a: number, b: number): boolean {
  const left = new Date(a)
  const right = new Date(b)
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth()
}

export function streakDays(timestamps: number[]): number {
  const unique = [...new Set(timestamps.map(dateKey))].sort().reverse()
  if (unique.length === 0) return 0
  const today = new Date()
  const todayKey = dateKey(today.getTime())
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  const yesterdayKey = dateKey(yesterday.getTime())
  if (unique[0] !== todayKey && unique[0] !== yesterdayKey) return 0

  const cursor = new Date(`${unique[0]}T12:00:00`)
  let streak = 0
  for (const key of unique) {
    if (key !== dateKey(cursor.getTime())) break
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}
