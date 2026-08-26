import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { X } from 'lucide-react'
import clsx from 'clsx'
import { Logo } from './Logo'
import { useSidebar } from '../context/SidebarContext'

export interface SidebarItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export function Sidebar({ items, footer }: { items: SidebarItem[]; footer?: ReactNode }) {
  const { isOpen, close } = useSidebar()

  return (
    <>
      {/* Fondo oscuro detrás del menú cuando está abierto en móvil */}
      <div
        onClick={close}
        aria-hidden="true"
        className={clsx(
          'fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden',
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        // Borde azul a la izquierda: identidad visual del panel de staff,
        // distinta del tema negro de diamond-front (usuarios).
        className={clsx(
          'fixed inset-y-0 left-0 z-50 flex h-full w-72 shrink-0 flex-col overflow-y-auto',
          'border-r border-diamond-border border-l-4 border-l-diamond-sky bg-diamond-surface p-4',
          'transition-transform duration-200 ease-out',
          'lg:static lg:z-auto lg:w-64 lg:translate-x-0 lg:bg-diamond-surface/60',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-8 flex items-center justify-between gap-2 px-2">
          <Logo className="h-10 w-10" showText />
          <button
            onClick={close}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-diamond-silver hover:bg-diamond-surface2 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={close}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-diamond-sky text-white'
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
    </>
  )
}
