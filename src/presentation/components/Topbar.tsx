import { LogOut, Menu } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useSidebar } from '../context/SidebarContext'
import { Button } from './ui/Button'

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user, logout } = useAuth()
  const { open } = useSidebar()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    toast.success('Sesión cerrada')
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex items-center gap-3 border-b border-diamond-sky/30 bg-diamond-bg/80 px-4 py-4 backdrop-blur sm:px-6">
      <button
        onClick={open}
        aria-label="Abrir menú"
        className="shrink-0 rounded-lg p-1.5 text-diamond-silver hover:bg-diamond-surface2 hover:text-diamond-white lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold text-diamond-white sm:text-xl">{title}</h1>
        {subtitle && <p className="truncate text-sm text-diamond-silver/70">{subtitle}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-diamond-white">{user?.name}</p>
          <p className="text-xs text-diamond-silver/60">{user?.email}</p>
        </div>
        <Button variant="secondary" onClick={handleLogout} aria-label="Salir">
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Salir</span>
        </Button>
      </div>
    </header>
  )
}
