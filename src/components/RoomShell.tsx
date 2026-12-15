import type { ReactNode } from 'react'
import type { ThemeId } from '../lib/types'
import { Scene } from './Scene'

interface RoomShellProps {
  theme: ThemeId
  animated: boolean
  children: ReactNode
}

export function RoomShell({ theme, animated, children }: RoomShellProps) {
  return (
    <div className="room" data-theme={theme}>
      <Scene theme={theme} animated={animated} />
      <div className="room-frame">{children}</div>
    </div>
  )
}
