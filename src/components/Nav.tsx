import { Box, List, Settings } from 'lucide-react'
import type { ScreenName } from '../types'

const tabs: Array<{ id: ScreenName; label: string; icon: typeof Box }> = [
  { id: 'home', label: '开饭盒', icon: Box },
  { id: 'records', label: '记录', icon: List },
  { id: 'settings', label: '设置', icon: Settings },
]

interface NavProps {
  active: ScreenName
  onChange: (screen: ScreenName) => void
}

export function Nav({ active, onChange }: NavProps) {
  return (
    <nav className="bottom-nav" aria-label="主导航">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`nav-tab ${active === id ? 'is-active' : ''}`}
          onClick={() => onChange(id)}
          aria-current={active === id ? 'page' : undefined}
        >
          <span className="nav-icon"><Icon size={19} strokeWidth={1.9} /></span>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
