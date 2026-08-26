import { Outlet } from 'react-router-dom'
import { LayoutDashboard, ShieldAlert, Users, Video, Wallet, UserCircle } from 'lucide-react'
import { Sidebar, type SidebarItem } from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { SidebarProvider } from '../context/SidebarContext'
import { ROLE_LABELS } from '../../domain/entities/User'

const items: SidebarItem[] = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/videos', label: 'Videos', icon: Video },
  { to: '/admin/plans', label: 'Planes', icon: Wallet },
  { to: '/admin/users', label: 'Clientes', icon: Users },
]

const CONSUMER_APP_URL = import.meta.env.VITE_CONSUMER_APP_URL as string | undefined

export function AdminLayout() {
  const { user } = useAuth()

  return (
    <SidebarProvider>
      <div className="flex h-screen flex-col bg-diamond-bg">
        {/* Franja azul fija: a simple vista, sin leer nada más, se nota que
            esta NO es la app de usuarios (esa es negra). */}
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 bg-diamond-sky px-4 py-1.5 text-center text-xs font-bold tracking-wide text-diamond-bg">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          PANEL DE ADMINISTRACIÓN — {user ? ROLE_LABELS[user.role] : ''} — no es el sitio de usuarios
        </div>

        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            items={items}
            footer={
              <div className="border-t border-diamond-border pt-3">
                <p className="px-2 text-xs text-diamond-silver/60">{user && ROLE_LABELS[user.role]}</p>
                {/* Cualquier admin/editor puede además entrar al sitio público a
                    consumir como usuario normal. */}
                {CONSUMER_APP_URL && (
                  <a
                    href={CONSUMER_APP_URL}
                    className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-diamond-silver transition-colors hover:bg-diamond-surface2 hover:text-diamond-white"
                  >
                    <UserCircle className="h-4 w-4" />
                    Ver como usuario
                  </a>
                )}
              </div>
            }
          />
          <main className="min-w-0 flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
