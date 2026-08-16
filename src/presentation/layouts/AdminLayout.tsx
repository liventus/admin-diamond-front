import { Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, Video, Wallet } from 'lucide-react'
import { Sidebar, type SidebarItem } from '../components/Sidebar'

const items: SidebarItem[] = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/videos', label: 'Videos', icon: Video },
  { to: '/admin/plans', label: 'Planes', icon: Wallet },
  { to: '/admin/users', label: 'Clientes', icon: Users },
]

export function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-diamond-bg">
      <Sidebar items={items} />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
