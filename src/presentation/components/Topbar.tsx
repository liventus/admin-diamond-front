import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/Button'

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    toast.success('Sesión cerrada')
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex items-center justify-between border-b border-diamond-border bg-diamond-bg/80 px-6 py-4 backdrop-blur">
      <div>
        <h1 className="text-xl font-semibold text-diamond-white">{title}</h1>
        {subtitle && <p className="text-sm text-diamond-silver/70">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-diamond-white">{user?.name}</p>
          <p className="text-xs text-diamond-silver/60">{user?.email}</p>
        </div>
        <Button variant="secondary" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Salir
        </Button>
      </div>
    </header>
  )
}
