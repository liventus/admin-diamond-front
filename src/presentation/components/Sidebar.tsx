import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import clsx from 'clsx'
import { Logo } from './Logo'

export interface SidebarItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export function Sidebar({ items, footer }: { items: SidebarItem[]; footer?: ReactNode }) {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-diamond-border bg-diamond-surface/60 p-4">
      <div className="mb-8 flex items-center gap-2 px-2">
        <Logo className="h-10 w-10" showText />
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-diamond-white text-diamond-bg'
                  : 'text-diamond-silver hover:bg-diamond-surface2 hover:text-diamond-white',
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      {footer}
    </aside>
  )
}
