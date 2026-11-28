import { Soup } from 'lucide-react'
import type { ReactNode } from 'react'
import { APP_NAME, APP_SUBTITLE } from '../constants'

interface AppHeaderProps {
  right?: ReactNode
}

export function AppHeader({ right }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-logo" aria-hidden="true"><Soup size={26} strokeWidth={1.8} /></span>
        <span>
          <span className="brand-name">{APP_NAME}</span>
          <span className="brand-sub">{APP_SUBTITLE}</span>
        </span>
      </div>
      {right ? <div className="header-side">{right}</div> : null}
    </header>
  )
}
